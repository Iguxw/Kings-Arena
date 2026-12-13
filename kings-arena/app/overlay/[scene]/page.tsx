import ArenaApp from '../../../components/arena-app';
import {scenes,Scene} from '../../../lib/overlays';
import {notFound} from 'next/navigation';
export default async function Output({params,searchParams}:{params:Promise<{scene:string}>;searchParams:Promise<{stage?:string}>}){const {scene}=await params;const {stage}=await searchParams;if(!scenes.includes(scene as Scene))notFound();return <ArenaApp overlay fixedScene={scene as Scene} fixedStage={stage}/>}
