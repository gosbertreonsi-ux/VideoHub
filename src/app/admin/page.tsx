export const dynamic = 'force-dynamic';
import React from 'react';
import {cookies} from 'next/headers';
import { isAdmin } from '../../lib/admin-auth';
import { db } from '../../lib/db';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';

interface AdminPageProps {
  searchParams: { error?: string; success?: string; failed_slug?: string };
}

export default async function AdminDashboardPage({ searchParams }: AdminPageProps) {
  
  // 🛡️ Identity Verification Gate
  const authorized = isAdmin(); 

  if (!authorized) {
    redirect('/admin/login');
  }

  // Secure Server Action pipeline to safely ingest data parameters into Neon Cloud
  async function handleAddTitle(formData: FormData) {
    'use server';
    if (!isAdmin()) redirect('/admin/login');

    const editId = String(formData.get('id') || '');
    const name = String(formData.get('name') || '').trim();
    const slugInput = formData.get('slug');
    const slug = typeof slugInput === 'string' ? slugInput.toLowerCase().trim() : '';
    const synopsis = formData.get('synopsis') as string;
    const posterUrl = formData.get('posterUrl') as string;
    const bannerUrl = String(formData.get('bannerUrl') || '').trim() || null;
    const releaseYear = parseInt(formData.get('releaseYear') as string);
    const sourceType = formData.get('sourceType') as any;
    const license = formData.get('license') as any;
    const fileUrl = formData.get('fileUrl') as string || null;
    
    // 🛠️ AUTOMATED YOUTUBE REGEX CLEANER EXTRACTION LOOP
    const embedIdInput = formData.get('embedId') as string || null;
    let embedId = null;

    if (embedIdInput) {
      const youtubeRegex = /(?:youtube\.com\/(?:[^\/]+\/.+\/|(?:v|e(?:mbed)?)\/|.*[?&]v=)|youtu\.be\/)([^"&?\/\s]{11})/i;
      const match = embedIdInput.match(youtubeRegex);
      embedId = match ? match[1] : embedIdInput.trim(); // Safely isolates the clean 11 character token string
    }

    if (sourceType === 'VIMEO' && embedIdInput) embedId = embedIdInput.trim().match(/^(?:https:\/\/(?:www\.|player\.)?vimeo\.com\/(?:video\/)?)?(\d+)$/)?.[1] ?? null;
    const https = (value: string | null) => { try { return !!value && new URL(value).protocol === 'https:'; } catch { return false; } };
    if (!name || name.length > 200 || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) || slug.length > 150 || !synopsis || synopsis.length > 10000 || !https(posterUrl) || (bannerUrl !== null && !https(bannerUrl)) || !Number.isInteger(releaseYear) || releaseYear < 1888 || releaseYear > 2100 || !['OWN','YOUTUBE','VIMEO'].includes(sourceType) || !['SELF_OWNED','CC_BY','EMBED_ONLY'].includes(license) || (sourceType === 'OWN' ? !https(fileUrl) || license === 'EMBED_ONLY' : sourceType === 'YOUTUBE' ? !/^[A-Za-z0-9_-]{11}$/.test(embedId || '') : !/^\d+$/.test(embedId || ''))) {
      redirect('/admin?error=missing_required_fields');
    }

    let isDuplicate = false;
    let failed = false;

    try {
      // 🏎️ Direct Database Ledger Ingestion Task
      const data = {
          name,
          slug,
          synopsis,
          posterUrl,
          bannerUrl,
          releaseYear,
          sourceType,
          license,
          fileUrl: sourceType === 'OWN' ? fileUrl : null,
          embedId: sourceType === 'OWN' ? null : embedId,
        };
      if(editId) await db.title.update({where:{id:editId},data}); else await db.title.create({data});
    } catch (error: any) {
      failed = true;
      // If code is P2002, it means a unique constraint URL slug collision happened in Postgres
      if (error.code === 'P2002') {
        isDuplicate = true;
      }
    }

    // 🛡️ CRITICAL FIX: Execute redirects outside the try/catch context block to respect Next.js routing engines
    if (isDuplicate) {
      redirect(`/admin?error=slug_already_exists&failed_slug=${slug}`);
    }

    if (failed) redirect('/admin?error=publish_failed');
    // Clear stale caching snapshots to force immediate refresh layouts globally
    revalidatePath('/');
    revalidatePath('/games');
    redirect('/admin?success=item_published_live');
  }

  async function manage(formData: FormData) {
    'use server';
    if (!isAdmin()) redirect('/');
    const action = String(formData.get('action') || '');
    const id = String(formData.get('id') || '');
    try {
      if (action === 'delete' && id && formData.get('confirm') === 'yes') await db.title.delete({where:{id}});
      else if (action === 'rename' && id) {
        const name = String(formData.get('name') || '').trim();
        if (!name || name.length > 200) throw new Error('Invalid name');
        await db.title.update({where:{id},data:{name}});
      } else if (action === 'collection') {
        const name = String(formData.get('name') || '').trim();
        const slug = String(formData.get('slug') || '').trim();
        if (!name || name.length > 200 || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) || slug.length > 150) throw new Error('Invalid collection');
        await db.collection.create({data:{name,slug}});
      } else if (action === 'genre' && id) {
        const genreId=String(formData.get('genreId')||'');
        await db.title.update({where:{id},data:{genres:{connect:{id:genreId}}}});
      } else if (action === 'unassign' && id) {
        await db.title.update({where:{id},data:{collections:{disconnect:{id:String(formData.get('collectionId')||'')}}}});
      } else if (action === 'assign' && id) {
        const collectionId = String(formData.get('collectionId') || '');
        await db.title.update({where:{id},data:{collections:{connect:{id:collectionId}}}});
      } else throw new Error('Invalid operation');
    } catch { redirect('/admin?error=management_failed'); }
    revalidatePath('/', 'layout');
    redirect('/admin?success=managed');
  }
  async function logout(){'use server';cookies().delete('vh_admin');redirect('/admin/login')}
  const titles = await db.title.findMany({orderBy:{name:'asc'},take:200,include:{genres:true,collections:true}});
  const collections = await db.collection.findMany({orderBy:{name:'asc'}});
  const genres = await db.genre.findMany({orderBy:{name:'asc'}});
  return (
    <div className="max-w-3xl mx-auto space-y-8 animate-page-entry">
      
      {/* 🧭 NOTIFICATION CONTROL CENTRE ALERTS BANNER PANEL */}
      {searchParams.error && searchParams.error !== 'slug_already_exists' && <p role="alert">Publishing failed. Check your input and database connection.</p>}
      {searchParams.error === 'slug_already_exists' && (
        <div className="p-4 bg-red-950/40 border border-red-900/50 rounded-xl text-red-400 text-xs font-semibold shadow-lg">
          ⚠️ **Ingestion Rejected:** A video asset with the web route address URL <span className="underline font-mono">"{searchParams.failed_slug}"</span> already exists inside your Neon database. Please choose a unique name slug!
        </div>
      )}

      {searchParams.success === 'item_published_live' && (
        <div className="p-4 bg-emerald-950/40 border border-emerald-900/50 rounded-xl text-emerald-400 text-xs font-semibold shadow-lg">
          🚀 **Success:** Media object validated, cleaned, and published down into your cloud data layers live!
        </div>
      )}

      <div className="border-b border-white/[0.04] pb-4">
        <h1 className="text-2xl font-black text-emerald-400 uppercase tracking-tight flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          Content studio
        </h1>
        <p className="text-xs text-[var(--text-muted)] mt-1">Verified administrator identity authenticated successfully.</p><form action={logout}><button className="cinema-tag">Sign out</button></form>
      </div>

      <form action={handleAddTitle} className="bg-[var(--panel)] border border-white/[0.04] rounded-2xl p-6 md:p-8 space-y-4 shadow-2xl">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1">
            <label className="text-[10px] font-black uppercase tracking-wider text-gray-400">Media Asset Name</label>
            <input type="text" name="name" required placeholder="e.g., Cyberpunk Synthwave Chill" className="w-full bg-[var(--bg)] border border-white/[0.06] rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-[var(--accent)]" />
          </div>
          <div className="space-y-1">
            <label className="text-[10px] font-black uppercase tracking-wider text-gray-400">URL Route Slug (Must be unique)</label>
            <input type="text" name="slug" required placeholder="e.g., cyberpunk-synthwave-track" className="w-full bg-[var(--bg)] border border-white/[0.06] rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-[var(--accent)]" />
          </div>
        </div>
        <div className="space-y-1">
          <label className="text-[10px] font-black uppercase tracking-wider text-gray-400">Synopsis / Description</label>
          <textarea name="synopsis" rows={3} required placeholder="Provide structural summary layout details..." className="w-full bg-[var(--bg)] border border-white/[0.06] rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-[var(--accent)]" />
        </div>
        <div className="space-y-1">
          <label className="text-[10px] font-black uppercase tracking-wider text-gray-400">Image Cover Poster URL</label>
          <input type="url" name="posterUrl" required placeholder="https://unsplash.com" className="w-full bg-[var(--bg)] border border-white/[0.06] rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-[var(--accent)]" />
        </div>
        <div className="space-y-1"><label htmlFor="bannerUrl">Landscape cinematic artwork (optional)</label><input id="bannerUrl" type="url" name="bannerUrl" placeholder="https://…/landscape.jpg" className="w-full rounded-lg p-3"/></div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="space-y-1">
            <label className="text-[10px] font-black uppercase tracking-wider text-gray-400">Release Year</label>
            <input type="number" name="releaseYear" defaultValue={2026} required className="w-full bg-[var(--bg)] border border-white/[0.06] rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-[var(--accent)]" />
          </div>
          <div className="space-y-1">
            <label className="text-[10px] font-black uppercase tracking-wider text-gray-400">Source Configuration</label>
            <select name="sourceType" className="w-full bg-[var(--bg)] border border-white/[0.06] rounded-lg px-3 py-2 text-xs text-white focus:outline-none">
              <option value="YOUTUBE">YOUTUBE Embed</option>
              <option value="OWN">OWN (Self-Hosted)</option>
              <option value="VIMEO">VIMEO Embed</option>
            </select>
          </div>
          <div className="space-y-1">
            <label className="text-[10px] font-black uppercase tracking-wider text-gray-400">Licensing Model</label>
            <select name="license" className="w-full bg-[var(--bg)] border border-white/[0.06] rounded-lg px-3 py-2 text-xs text-white focus:outline-none">
              <option value="EMBED_ONLY">EMBED_ONLY</option>
              <option value="SELF_OWNED">SELF_OWNED</option>
              <option value="CC_BY">CC_BY Attribution</option>
            </select>
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1">
            <label className="text-[10px] font-black uppercase tracking-wider text-gray-400">YouTube / Vimeo ID or URL</label>
            <input type="text" name="embedId" placeholder="Pasted full links strip automatically..." className="w-full bg-[var(--bg)] border border-white/[0.06] rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-[var(--accent)]" />
          </div>
          <div className="space-y-1">
            <label className="text-[10px] font-black uppercase tracking-wider text-gray-400">Download Link Target URL (If OWN)</label>
            <input type="url" name="fileUrl" placeholder="https://storage.internal" className="w-full bg-[var(--bg)] border border-white/[0.06] rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-[var(--accent)]" />
          </div>
        </div>
        <div className="pt-4">
          <button type="submit" className="w-full py-3 bg-[#e8a744] text-[#05070c] font-black text-xs uppercase tracking-widest rounded-xl transition-all shadow-lg hover:brightness-110">
            Publish title
          </button>
        </div>
      </form>
      {searchParams.success === 'managed' && <p role="status">Changes saved.</p>}
      <section className="space-y-4">
        <h2 className="text-xl font-bold">Manage collections</h2>
        <form action={manage} className="flex flex-wrap gap-2">
          <input type="hidden" name="action" value="collection"/>
          <input name="name" required placeholder="Collection name" className="bg-gray-900 p-2"/>
          <input name="slug" required placeholder="collection-slug" className="bg-gray-900 p-2"/>
          <button className="bg-cyan-800 p-2 rounded">Create collection</button>
        </form>
        <h2 className="text-xl font-bold">Manage titles</h2>
        {titles.map(title => <div key={title.id} className="border border-gray-700 rounded p-4 space-y-2">
          <details><summary className="cursor-pointer text-amber-300">Edit full media details</summary><form action={handleAddTitle} className="admin-edit"><input type="hidden" name="id" value={title.id}/>{(['name','slug','posterUrl','bannerUrl','fileUrl','embedId'] as const).map(k=><label key={k}>{k}<input name={k} defaultValue={title[k]||''}/></label>)}<label>Synopsis<textarea name="synopsis" defaultValue={title.synopsis}/></label><label>Year<input type="number" name="releaseYear" defaultValue={title.releaseYear}/></label><label>Source<select name="sourceType" defaultValue={title.sourceType}>{['OWN','YOUTUBE','VIMEO'].map(s=><option key={s}>{s}</option>)}</select></label><label>License<select name="license" defaultValue={title.license}>{['SELF_OWNED','CC_BY','EMBED_ONLY'].map(s=><option key={s}>{s}</option>)}</select></label><button className="cinema-tag">Save details</button></form></details>{genres.length>0&&<form action={manage} className="flex flex-wrap gap-2"><input type="hidden" name="action" value="genre"/><input type="hidden" name="id" value={title.id}/><select name="genreId" aria-label="Genre">{genres.map(g=><option key={g.id} value={g.id}>{g.name}</option>)}</select><button>Add genre</button></form>}{title.collections.map(c=><form key={c.id} action={manage} className="flex gap-2"><input type="hidden" name="action" value="unassign"/><input type="hidden" name="id" value={title.id}/><input type="hidden" name="collectionId" value={c.id}/><span>{c.name}</span><button>Remove from collection</button></form>)}<form action={manage} className="flex flex-wrap gap-2"><input type="hidden" name="action" value="rename"/><input type="hidden" name="id" value={title.id}/><input name="name" defaultValue={title.name} required className="bg-gray-900 p-2"/><button>Save name</button></form>
          {collections.length > 0 && <form action={manage} className="flex gap-2"><input type="hidden" name="action" value="assign"/><input type="hidden" name="id" value={title.id}/><select name="collectionId" className="bg-gray-900 p-2">{collections.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select><button>Add to collection</button></form>}
          <form action={manage} className="flex gap-2"><input type="hidden" name="action" value="delete"/><input type="hidden" name="id" value={title.id}/><label><input type="checkbox" name="confirm" value="yes" required/> Confirm deletion</label><button className="text-red-400">Delete</button></form>
        </div>)}
      </section>
    </div>
  );
}
