import './globals.css';
import React from 'react';
import { NavigationHeader } from '../components/layout/Header';
export const metadata={title:'VideoHub — Cinema and media',description:'Discover and watch authorized media.'};
export default function RootLayout({children}:{children:React.ReactNode}){
 return <html lang="en"><body className="cinema-body"><NavigationHeader/><div className="cinema-content">{children}</div></body></html>;
}
