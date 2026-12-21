import { redirect } from 'next/navigation';
export default function GameDetailPage({params}:{params:{slug:string}}) {
  redirect('/title/'+encodeURIComponent(params.slug));
}
