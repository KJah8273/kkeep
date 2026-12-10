import type {Metadata} from 'next';
import {GlassChatShell,GlassNav} from '@/components/kkeep-glass';
import KkeepChat from '@/components/kkeep-chat';


export const metadata:Metadata={
  title:'Chat · Kkeep',
  description:'Chat with the Kkeep community, find friends, and make your profile your own.',
  robots:{index:false,follow:true},
};

export default function ChatPage(){
  return <GlassChatShell><KkeepChat navigation={<GlassNav view="chat"/>}/></GlassChatShell>;
}
