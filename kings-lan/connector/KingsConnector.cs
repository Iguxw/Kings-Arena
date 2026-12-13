using System;
using System.IO;
using System.Net;
using System.Net.Security;
using System.Security.Cryptography.X509Certificates;
using System.Text;
using System.Threading;
using System.Collections;
using System.Collections.Generic;
using System.Web.Script.Serialization;
using System.Windows.Forms;

// No listener, account passwords, Riot key, registry changes or administrator rights.
class KingsConnector {
 const string Destination="https://transmissao.example.com/api/live-ingest";
 const string Local="https://127.0.0.1:2999/liveclientdata/allgamedata";
 static readonly JavaScriptSerializer Json=new JavaScriptSerializer { MaxJsonLength=2000000, RecursionLimit=40 };
 static X509Certificate2 RiotRoot;
 static bool stopping=false;
 static string lastMessage="";
 static IDictionary<string,object> Obj(object v){return v as IDictionary<string,object>;}
 static object Get(IDictionary<string,object> o,string k){return o!=null&&o.ContainsKey(k)?o[k]:null;}
 static string Text(IDictionary<string,object> o,string k){return Convert.ToString(Get(o,k));}
 static byte[] Read(Stream stream,int max){using(stream)using(var memory=new MemoryStream()){byte[] b=new byte[4096];int n;while((n=stream.Read(b,0,b.Length))>0){if(memory.Length+n>max)throw new Exception("Resposta excedeu o limite.");memory.Write(b,0,n);}return memory.ToArray();}}
 static bool ValidateRiot(object sender,X509Certificate cert,X509Chain supplied,SslPolicyErrors errors){
  var request=sender as HttpWebRequest;
  if(request==null||request.RequestUri.AbsoluteUri!=Local||cert==null||RiotRoot==null)return false;
  using(var chain=new X509Chain()){
   chain.ChainPolicy.ExtraStore.Add(RiotRoot);chain.ChainPolicy.RevocationMode=X509RevocationMode.NoCheck;
   chain.ChainPolicy.VerificationFlags=X509VerificationFlags.AllowUnknownCertificateAuthority;
   if(!chain.Build(new X509Certificate2(cert))||chain.ChainElements.Count<2)return false;
   foreach(var error in chain.ChainStatus)if(error.Status!=X509ChainStatusFlags.NoError&&error.Status!=X509ChainStatusFlags.UntrustedRoot)return false;
   return chain.ChainElements[chain.ChainElements.Count-1].Certificate.Thumbprint==RiotRoot.Thumbprint;
  }
 }
 static IDictionary<string,object> ReadGame(){
  var request=(HttpWebRequest)WebRequest.Create(Local);request.Method="GET";request.Timeout=2500;request.ReadWriteTimeout=2500;request.Proxy=null;request.AllowAutoRedirect=false;
  // Trust is scoped to this single loopback request and the bundled Riot root.
  request.ServerCertificateValidationCallback=ValidateRiot;
  using(var response=(HttpWebResponse)request.GetResponse()){if(response.StatusCode!=HttpStatusCode.OK)throw new Exception("LoL indisponivel.");return Obj(Json.DeserializeObject(Encoding.UTF8.GetString(Read(response.GetResponseStream(),1500000))));}
 }
 static IDictionary<string,object> Frame(IDictionary<string,object> game){
  long sequence=(long)(DateTime.UtcNow-new DateTime(1970,1,1)).TotalMilliseconds;
  var result=new Dictionary<string,object>{{"sequence",sequence},{"status",game==null?"waiting":"live"}};
  if(game==null)return result;var roster=Get(game,"allPlayers") as ICollection;if(roster!=null&&roster.Count==0){result["status"]="waiting";return result;}
  var data=Obj(Get(game,"gameData"));result["gameData"]=new Dictionary<string,object>{{"gameTime",Get(data,"gameTime")},{"gameMode",Get(data,"gameMode")},{"mapNumber",Get(data,"mapNumber")}};
  var players=new List<object>();var all=Get(game,"allPlayers") as IEnumerable;
  if(all==null)throw new Exception("O LoL ainda nao enviou os jogadores.");
  foreach(var value in all){if(players.Count>=10)throw new Exception("Esta partida nao e 5 contra 5.");var p=Obj(value);var scores=Obj(Get(p,"scores"));var items=new List<object>();var sourceItems=Get(p,"items") as IEnumerable;if(sourceItems!=null)foreach(var item in sourceItems){if(items.Count>=7)break;items.Add(new Dictionary<string,object>{{"itemID",Get(Obj(item),"itemID")}});}
   // Never upload activePlayer, events, account identifiers, runes or unrelated data.
   players.Add(new Dictionary<string,object>{{"riotId",Get(p,"riotId")??Get(p,"summonerName")},{"rawChampionName",Get(p,"rawChampionName")},{"championName",Get(p,"championName")},{"team",Get(p,"team")},{"isBot",Get(p,"isBot")},{"isDead",Get(p,"isDead")},{"respawnTimer",Get(p,"respawnTimer")},{"level",Get(p,"level")},{"items",items},{"scores",new Dictionary<string,object>{{"kills",Get(scores,"kills")},{"deaths",Get(scores,"deaths")},{"assists",Get(scores,"assists")},{"creepScore",Get(scores,"creepScore")}}}});
  }result["allPlayers"]=players;return result;
 }
 static void Message(string message){if(lastMessage==message)return;lastMessage=message;Console.WriteLine(DateTime.Now.ToString("HH:mm:ss")+"  "+message);}
 static bool Send(string token,IDictionary<string,object> frame){
  byte[] body=Encoding.UTF8.GetBytes(Json.Serialize(frame));if(body.Length>24000)throw new Exception("Dados excederam o limite.");
  var request=(HttpWebRequest)WebRequest.Create(Destination);request.Method="POST";request.Timeout=10000;request.ReadWriteTimeout=10000;request.AllowAutoRedirect=false;request.ContentType="application/json";request.Headers["X-Live-Key"]=token;request.ContentLength=body.Length;
  using(var output=request.GetRequestStream())output.Write(body,0,body.Length);
  try{using(var response=(HttpWebResponse)request.GetResponse()){if(response.StatusCode!=HttpStatusCode.OK)throw new Exception();Message(Convert.ToString(frame["status"])=="live"?"Conectado. Dados enviados ao overlay.":"Conectado ao site. Aguardando partida no LoL.");return true;}}
  catch(WebException e){var response=e.Response as HttpWebResponse;if(response==null){Message("Sem conexao com o site. Tentando novamente...");return true;}
   using(response){int status=(int)response.StatusCode;string message="";try{message=Text(Obj(Json.DeserializeObject(Encoding.UTF8.GetString(Read(response.GetResponseStream(),4000)))),"error");}catch{}
    if(status==403||status==409){Message("Conexao encerrada: "+message+" Gere outra no controlador.");return false;}
    if(status==422||status==400){Message("Confira o controlador: "+message);Thread.Sleep(5000);return true;}
    if(status==429){Message("Limite de consultas. Aguardando um minuto...");Thread.Sleep(60000);return true;}
    Message("Site temporariamente indisponivel. Tentando novamente...");return true;
   }
  }
 }
 [STAThread] static void Main(string[] args){
  Console.Title="Kings Lendeas - Conector do observador";Console.WriteLine("KINGS LENDEAS | PARTIDA AO VIVO\nMantenha esta janela aberta durante o jogo. Ctrl+C para encerrar.\n");
  Console.CancelKeyPress+=(sender,e)=>{stopping=true;e.Cancel=true;};
  ServicePointManager.SecurityProtocol=SecurityProtocolType.Tls12;
  try{
   string configPath=null;if(args.Length==1&&args[0]=="--check"){using(var stream=typeof(KingsConnector).Assembly.GetManifestResourceStream("RiotRoot"))RiotRoot=new X509Certificate2(Read(stream,20000));Console.WriteLine("Certificado oficial Riot carregado. Endpoint local fixo e destino HTTPS fixo.");try{var game=ReadGame();Console.WriteLine("LoL respondeu. Jogadores: "+((ICollection)Get(game,"allPlayers")).Count);var info=Obj(Get(game,"gameData"));Console.WriteLine("Modo: "+Text(info,"gameMode")+" | Mapa: "+Text(info,"mapNumber")+" | Tempo: "+Text(info,"gameTime"));Console.WriteLine("Campos: "+String.Join(", ",game.Keys));}catch{Console.WriteLine("Aguardando partida: o LoL nao disponibilizou dados locais agora.");}return;}
   if(args.Length==1)configPath=args[0];else using(var dialog=new OpenFileDialog()){dialog.Title="Selecione Kings-conexao.json baixado no controlador";dialog.Filter="Conexao Kings (*.json)|*.json";if(dialog.ShowDialog()!=DialogResult.OK)return;configPath=dialog.FileName;}
   if(new FileInfo(configPath).Length>20000)throw new Exception("Arquivo de conexao invalido.");
   var config=Obj(Json.DeserializeObject(File.ReadAllText(configPath,Encoding.UTF8)));var token=Text(config,"token");
   if(Convert.ToInt32(Get(config,"version"))!=1||Text(config,"endpoint")!=Destination||!System.Text.RegularExpressions.Regex.IsMatch(token,"^[a-f0-9]{64}$"))throw new Exception("Use o arquivo de conexao gerado pelo controlador Kings.");
   long expires=Convert.ToInt64(Get(config,"expiresAt"));if((DateTime.UtcNow-new DateTime(1970,1,1)).TotalMilliseconds>=expires)throw new Exception("Conexao expirada. Gere outra no controlador.");
   using(var stream=typeof(KingsConnector).Assembly.GetManifestResourceStream("RiotRoot"))RiotRoot=new X509Certificate2(Read(stream,20000));
   Console.WriteLine("Jogo: "+Text(config,"description")+"\nAzul: "+Text(config,"blueTeam")+"\n");
   while(!stopping&&(DateTime.UtcNow-new DateTime(1970,1,1)).TotalMilliseconds<expires){IDictionary<string,object> game=null;try{game=ReadGame();}catch{}try{if(!Send(token,Frame(game)))break;}catch{Message("Conexao interrompida. Tentando novamente...");}for(int i=0;i<20&&!stopping;i++)Thread.Sleep(100);}
  }catch(Exception e){Console.WriteLine("Nao foi possivel iniciar: "+e.Message);}
  Console.WriteLine("Conector encerrado. Pressione Enter para fechar.");Console.ReadLine();
 }
}
