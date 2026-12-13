# Kings Lêndeas — edição local pela VPN

Esta branch disponibiliza a versão independente do site hospedado. Acesse [o guia de instalação e configuração](kings-lan/README.md).

```powershell
cd kings-lan
npm ci
powershell -ExecutionPolicy Bypass -File scripts/setup-local-network.ps1 -VpnIp 100.70.1.2
npm run dev:lan
```

Substitua o IP do exemplo pelo IPv4 real da VPN. Use uma VPN autenticada e mantenha os arquivos de segredos e a base local fora do Git.
