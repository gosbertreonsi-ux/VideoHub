import {redirect} from 'next/navigation';
export default function Library({searchParams}:{searchParams:Record<string,string>}){redirect('/browse?'+new URLSearchParams(searchParams))}
