import React, { useEffect, useRef, useState } from 'react';
import { motion, useScroll, useTransform, AnimatePresence } from 'framer-motion';
import {
  ArrowRight, ArrowUpRight, Sparkles, Users, Code2, Smartphone, ShieldCheck,
  Clock3, Layers3, MousePointer2, Square, Circle, Type, PenTool, Image as ImageIcon,
  Share2, Play, ChevronDown, Menu, X, Check, Zap, Monitor, WandSparkles, LayoutTemplate,
  Github, Instagram, Twitter, Command, Plus, Search, Bell, MoreHorizontal, Folder,
  SlidersHorizontal, Eye, Download, Laptop, Tablet, CreditCard, ArrowLeft, PanelsTopLeft, Undo2, Redo2
} from 'lucide-react';
import './styles.css';
import { supabase, isSupabaseConfigured } from './lib/supabase.js';

const features = [
  { icon: Sparkles, title: 'AI Design Generation', desc: 'Turn a simple prompt into editable interfaces, complete screens and full websites.', tone: 'lime' },
  { icon: Users, title: 'Real-Time Collaboration', desc: 'Design together with live cursors, comments, shared libraries and team spaces.', tone: 'mint' },
  { icon: Code2, title: 'Design to Code', desc: 'Export clean React, HTML, CSS and Tailwind code from your designs.', tone: 'lime' },
  { icon: Smartphone, title: 'Responsive Intelligence', desc: 'Create and manage desktop, tablet and mobile layouts with less repetitive work.', tone: 'mint' },
  { icon: ShieldCheck, title: 'Design Quality Check', desc: 'Catch accessibility, contrast, spacing and consistency issues before handoff.', tone: 'lime' },
  { icon: Clock3, title: 'Version History', desc: 'Track changes, compare iterations and restore any previous version.', tone: 'mint' },
];
const plans = [
  { name: 'Student', price: '199', desc: 'For students and learners.', tag: '1 MONTH FREE', icon: 'graduation', items: ['All core design tools', 'AI design credits (monthly)', 'Unlimited personal projects', 'PNG, SVG and PDF export'], cta: 'Start free trial' },
  { name: 'Creator', price: '299', desc: 'For individual creators and freelancers.', icon: 'pen', items: ['Everything in Student', 'Higher AI credits', 'Custom components', 'Basic design system', 'Priority support'], cta: 'Get Creator' },
  { name: 'Pro', price: '499', desc: 'For professional designers and developers.', icon: 'crown', popular: true, items: ['Everything in Creator', 'Advanced AI generation', 'Design-to-code export', 'Team libraries and handoff', 'Version history'], cta: 'Get Pro' },
  { name: 'Team', price: '699', desc: 'For collaborative teams and startups.', icon: 'users', items: ['Everything in Pro', 'Collaborative workspaces', 'Role and access control', 'Centralized design system', 'Team management'], cta: 'Get Team' },
];

function Logo() { return <a className="brand" href="#home" aria-label="ArcDesign AI home"><span className="brand-mark"><span /></span><span>ArcDesign <b>AI</b></span></a>; }
function Button({ children, kind='primary', href='#pricing', ...props }) { return <a className={`btn ${kind}`} href={href} {...props}>{children}</a>; }

function EditorPreview() {
  const [tab, setTab] = useState('Design');
  const [zoom, setZoom] = useState(100);
  return <motion.div className="editor-float" initial={{ opacity: 0, y: 55, rotate: 2 }} animate={{ opacity: 1, y: 0, rotate: 0 }} transition={{ duration: 1, delay: .25, ease: [.2,.8,.2,1] }} whileHover={{ y: -8, rotate: -.4 }}>
    <div className="editor-top"><div className="mini-brand"><span className="brand-mark small"><span /></span> ArcDesign AI</div><span className="crumb">Sneaker Store <ChevronDown size={12}/></span><div className="avatar-stack"><i>R</i><i>E</i><i>+</i></div><button className="share-btn"><Share2 size={13}/> Share</button><Play size={14}/></div>
    <div className="editor-body">
      <div className="tool-rail"><MousePointer2/><Square/><Circle/><Type/><PenTool/><ImageIcon/></div>
      <div className="canvas-area"><div className="canvas-ruler">0&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp; 200&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp; 400&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp; 600&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp; 800</div>
        <div className="artboard"><div className="art-nav"><b>NEXA</b><span>Home&nbsp;&nbsp; Shop&nbsp;&nbsp; Collections&nbsp;&nbsp; About</span><span className="nav-dot"/></div><div className="art-content"><div><small>NEW COLLECTION / 2026</small><h3>Ultra<br/><em>Sneakers.</em></h3><p>Performance meets style.</p><button>Shop now <ArrowRight size={12}/></button></div><div className="shoe-wrap"><div className="shoe-glow"/><img src="https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=800&q=85" alt="Red sneaker product concept"/></div></div><div className="selection-box"><span/><span/><span/><span/></div><div className="art-footer"><span>01 / FEATURED DROP</span><span>SCROLL TO EXPLORE ↓</span></div></div>
      </div>
      <div className="inspector"><div className="inspector-tabs">{['Design','Prototype','Inspect'].map(t=><button className={tab===t?'active':''} onClick={()=>setTab(t)} key={t}>{t}</button>)}</div><small>FRAME</small><div className="field-grid"><span>W&nbsp; 1440</span><span>H&nbsp; 900</span><span>X&nbsp; 0</span><span>Y&nbsp; 0</span></div><small>FILL</small><div className="fill-row"><i/> Linear gradient <b>100%</b></div><small>STROKE</small><div className="empty-field"/><small>EFFECTS</small><div className="empty-field"/><small>LAYOUT GRID</small><div className="empty-field"/></div>
    </div><div className="editor-bottom"><span><span className="online-dot"/> All changes saved</span><span className="zoom-controls"><button onClick={()=>setZoom(Math.max(50,zoom-10))}>−</button>{zoom}%<button onClick={()=>setZoom(Math.min(150,zoom+10))}>+</button></span></div>
  </motion.div>;
}

function PromptDemo() {
  const [prompt, setPrompt] = useState('Create a modern e-commerce landing page for sneakers with a dark theme, neon green accents and product animations.');
  const [generated, setGenerated] = useState(false);
  const [busy, setBusy] = useState(false);
  const run = () => { if (busy) return; setBusy(true); setGenerated(false); setTimeout(()=>{setBusy(false);setGenerated(true)}, 1500); };
  return <div className="ai-demo-grid"><div className="ai-copy"><div className="eyebrow"><Sparkles size={14}/> FROM PROMPT TO PIXEL-PERFECT</div><h2>Your idea.<br/><span>Made editable.</span></h2><p>Describe what you imagine. ArcDesign turns your words into real design layers you can select, refine and make your own.</p><div className="ai-benefits"><span><Check/> Real editable layers</span><span><Check/> Your design system</span><span><Check/> Responsive by default</span></div></div>
    <div className="prompt-window"><div className="prompt-head"><div><span className="live-pulse"/> AI DESIGN AGENT <b>BETA</b></div><span className="model-label">ARC INTELLIGENCE <ChevronDown size={12}/></span></div><div className="prompt-tabs"><span className="selected"><WandSparkles size={14}/> Generate</span><span>Edit</span><span>Variations</span><span>Code</span></div><label className="prompt-label">DESCRIBE WHAT YOU WANT TO CREATE</label><textarea value={prompt} onChange={e=>setPrompt(e.target.value)} aria-label="Describe your design"/><div className="prompt-bottom"><span><Plus size={15}/> Add reference</span><span>{prompt.length}/500</span></div><div className="prompt-actions"><div className="prompt-chips"><button onClick={()=>setPrompt('Create a SaaS dashboard with analytics, charts and a clean dark theme.')}>SaaS dashboard</button><button onClick={()=>setPrompt('Design a mobile banking app with a simple, accessible interface.')}>Mobile app</button></div><button className="generate-btn" onClick={run} disabled={!prompt.trim()||busy}>{busy?<><span className="spinner"/> Building</>:<>{generated?'Regenerate':'Generate design'} <ArrowRight size={15}/></>}</button></div>{generated&&<motion.div className="generated-note" initial={{opacity:0,y:8}} animate={{opacity:1,y:0}}><Check size={14}/> Demo state: your prompt is ready for the design-generation engine.</motion.div>}</div></div>;
}

function DashboardPreview() { return <div className="dashboard-mock"><aside><div className="dash-logo"><span className="brand-mark small"><span/></span> ArcDesign</div>{['Home','Projects','Recent','Templates','Libraries','Team','AI Studio'].map((x,i)=>{const Icon=[LayoutTemplate,Folder,Clock3,Layers3,Command,Users,Sparkles][i];return <div className={`dash-link ${i===0?'on':''}`} key={x}><Icon size={15}/>{x}</div>})}<div className="storage"><span>Storage</span><b>12.4 GB / 50 GB</b><i><em/></i></div></aside><main><div className="dash-welcome"><div><small>MONDAY, 20 DECEMBER</small><h3>Good to see you again<span>.</span></h3><p>What are we creating today?</p></div><div className="dash-actions"><button><Search size={15}/></button><button><Bell size={15}/></button><span className="user-avatar">R</span></div></div><div className="quick-actions"><div><span className="quick-icon bright"><Plus/></span><b>New design</b><small>Start with a blank canvas</small></div><div><span className="quick-icon"><Sparkles/></span><b>Generate with AI</b><small>Start from a prompt</small></div><div><span className="quick-icon"><Download/></span><b>Import file</b><small>Figma, Sketch, SVG</small></div><div><span className="quick-icon"><Users/></span><b>New team</b><small>Invite collaborators</small></div></div><div className="recent-head"><b>Recent projects</b><a href="#features">View all <ArrowRight size={13}/></a></div><div className="project-grid">{['Sneaker Store','SaaS Dashboard','Portfolio v3'].map((x,i)=><div className="project-card" key={x}><div className={`project-thumb thumb-${i}`}><div className="thumb-lines"/><div className="thumb-art">{i===0?'NEXA':i===1?'INSIGHT':'STUDIO'}<span/></div></div><div className="project-meta"><b>{x}</b><small>Edited {i+1}h ago</small><MoreHorizontal size={15}/></div></div>)}</div></main></div>; }

function Header({onAuth}) { const [open,setOpen]=useState(false); return <header className="site-header"><div className="header-inner"><Logo/><nav className={open?'nav-open':''}><a href="#product" onClick={()=>setOpen(false)}>Product <ChevronDown size={12}/></a><a href="#features" onClick={()=>setOpen(false)}>Features</a><a href="#showcase" onClick={()=>setOpen(false)}>Resources <ChevronDown size={12}/></a><a href="#pricing" onClick={()=>setOpen(false)}>Pricing</a></nav><div className="header-right"><button className="login auth-trigger" onClick={()=>onAuth('login')}>Log in</button><button className="btn primary auth-trigger" onClick={()=>onAuth('signup')}>Get started <ArrowRight size={15}/></button></div><button className="mobile-menu" onClick={()=>setOpen(!open)} aria-label="Toggle navigation">{open?<X/>:<Menu/>}</button></div></header>; }


function AuthScreen({mode,onMode,onClose,onAuthenticated}) {
  const [fullName,setFullName]=useState('');
  const [email,setEmail]=useState('');
  const [password,setPassword]=useState('');
  const [notice,setNotice]=useState('');
  const [error,setError]=useState('');
  const [busy,setBusy]=useState(false);
  const isSignup=mode==='signup';
  const clearMessages=()=>{setNotice('');setError('')};
  const provider=async(name)=>{
    clearMessages();
    if(!isSupabaseConfigured){setError('Authentication is not configured yet. Add your Supabase URL and anon key to the Vercel environment variables.');return;}
    setBusy(true);
    const {error:oauthError}=await supabase.auth.signInWithOAuth({provider:name,options:{redirectTo:window.location.origin}});
    if(oauthError){setError(oauthError.message);setBusy(false);}
  };
  const submit=async(e)=>{
    e.preventDefault();clearMessages();
    if(!isSupabaseConfigured){setError('Connect Supabase first by adding VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in Vercel.');return;}
    setBusy(true);
    try{
      if(isSignup){
        const {data,error:signupError}=await supabase.auth.signUp({email,password,options:{data:{full_name:fullName},emailRedirectTo:window.location.origin}});
        if(signupError) throw signupError;
        if(data.session){onAuthenticated(data.session.user);}
        else setNotice('Account created. Check your email for the verification link, then return here to log in.');
      }else{
        const {data,error:loginError}=await supabase.auth.signInWithPassword({email,password});
        if(loginError) throw loginError;
        onAuthenticated(data.user);
      }
    }catch(err){setError(err.message||'Authentication failed. Please try again.');}
    finally{setBusy(false);}
  };
  const resetPassword=async()=>{
    clearMessages();
    if(!isSupabaseConfigured){setError('Connect Supabase first to enable password recovery.');return;}
    if(!email){setError('Enter your email address first.');return;}
    setBusy(true);
    const {error:resetError}=await supabase.auth.resetPasswordForEmail(email,{redirectTo:window.location.origin});
    if(resetError)setError(resetError.message);else setNotice('Password reset email sent. Check your inbox.');
    setBusy(false);
  };
  return <motion.div className="auth-overlay" initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} onMouseDown={e=>{if(e.target===e.currentTarget&&!busy)onClose()}}>
    <motion.section className="auth-panel" initial={{opacity:0,y:22,scale:.98}} animate={{opacity:1,y:0,scale:1}} exit={{opacity:0,y:12,scale:.98}} transition={{duration:.28}} role="dialog" aria-modal="true" aria-labelledby="auth-title">
      <button className="auth-close" onClick={onClose} aria-label="Close" disabled={busy}><X size={19}/></button>
      <div className="auth-brand"><span className="brand-mark"><span/></span><span>ArcDesign <b>AI</b></span></div>
      <div className="auth-heading"><div className="eyebrow"><Sparkles size={13}/> YOUR CREATIVE SPACE</div><h2 id="auth-title">{isSignup?'Create your account':'Welcome back'}<span>.</span></h2><p>{isSignup?'Start creating with ArcDesign AI.':'Sign in to continue to your workspace.'}</p></div>
      <div className="auth-switch"><button className={!isSignup?'active':''} onClick={()=>{onMode('login');clearMessages()}}>Log in</button><button className={isSignup?'active':''} onClick={()=>{onMode('signup');clearMessages()}}>Sign up</button></div>
      <div className="auth-socials">
        <button onClick={()=>provider('google')} disabled={busy}><span className="google-g">G</span> Continue with Google</button>
        <button onClick={()=>provider('github')} disabled={busy}><Github size={18}/> Continue with GitHub</button>
        <button onClick={()=>provider('apple')} disabled={busy}><svg className="apple-logo" width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" style={{width:'18px',height:'18px',minWidth:'18px',maxWidth:'18px',minHeight:'18px',maxHeight:'18px',display:'block',flex:'0 0 18px'}}><path fill="currentColor" d="M16.7 12.8c0-2.1 1.7-3.1 1.8-3.2-1-1.5-2.6-1.7-3.2-1.7-1.3-.1-2.5.8-3.2.8-.7 0-1.7-.8-2.8-.8-1.5 0-2.9.9-3.7 2.2-1.6 2.8-.4 6.9 1.1 9.1.7 1.1 1.5 2.3 2.6 2.2 1-.1 1.4-.7 2.7-.7s1.7.7 2.8.7c1.2 0 1.9-1.1 2.6-2.2.8-1.2 1.1-2.4 1.1-2.5-.1 0-2-.8-2-3.9ZM14.6 6.5c.6-.8 1-1.8.9-2.8-.9 0-2 .6-2.7 1.4-.6.7-1.1 1.7-1 2.7 1 .1 2.1-.5 2.8-1.3Z"/></svg> Continue with Apple</button>
      </div>
      <div className="auth-divider"><span/> <small>OR CONTINUE WITH EMAIL</small> <span/></div>
      <form className="auth-form" onSubmit={submit}>
        {isSignup&&<label>Full name<input type="text" placeholder="Your name" value={fullName} onChange={e=>setFullName(e.target.value)} autoComplete="name" required/></label>}
        <label>Email address<input type="email" placeholder="you@example.com" value={email} onChange={e=>setEmail(e.target.value)} autoComplete="email" required/></label>
        <label>Password<input type="password" placeholder={isSignup?'At least 8 characters':'Your password'} value={password} onChange={e=>setPassword(e.target.value)} minLength={8} autoComplete={isSignup?'new-password':'current-password'} required/></label>
        {!isSignup&&<button type="button" className="forgot-link" onClick={resetPassword} disabled={busy}>Forgot password?</button>}
        <button className="auth-submit" type="submit" disabled={busy}>{busy?'Please wait…':isSignup?'Create account':'Log in'} {!busy&&<ArrowRight size={16}/>}</button>
      </form>
      {error&&<div className="auth-notice auth-error" role="alert">{error}</div>}
      {notice&&<div className="auth-notice" role="status">{notice}</div>}
      <p className="auth-terms">By continuing, you agree to our <a href="#terms" onClick={onClose}>Terms</a> and <a href="#privacy" onClick={onClose}>Privacy Policy</a>.</p>
      <div className="auth-foot">{isSignup?'Already have an account?':'New to ArcDesign AI?'} <button onClick={()=>{onMode(isSignup?'login':'signup');clearMessages()}}>{isSignup?'Log in':'Create an account'}</button></div>
    </motion.section>
  </motion.div>;
}



function DesignEditor({project,onBack,onSave}) {
  const [name,setName]=useState(project.name||'Untitled canvas');
  const [background,setBackground]=useState(project.background||'#f5f1e9');
  const [accent,setAccent]=useState(project.accent||'#b7d66b');
  const [elements,setElements]=useState(()=>Array.isArray(project.elements)&&project.elements.length?project.elements:[
    {id:'brand',type:'text',label:'Brand name',text:'FORM & FIELD',x:6,y:7,width:30,height:5,color:'#263329',fontSize:15,fontWeight:800},
    {id:'nav',type:'text',label:'Navigation',text:'Shop     Our story     Journal     Contact',x:48,y:8,width:46,height:4,color:'#526052',fontSize:11,fontWeight:600},
    {id:'eyebrow',type:'text',label:'Eyebrow',text:'THE EVERYDAY RITUAL',x:7,y:29,width:32,height:4,color:'#71806b',fontSize:10,fontWeight:700},
    {id:'hero',type:'text',label:'Hero heading',text:'Find your\\n natural rhythm.',x:7,y:36,width:48,height:22,color:'#263329',fontSize:46,fontWeight:700},
    {id:'copy',type:'text',label:'Description',text:'Thoughtful essentials, made to bring a little more calm to your everyday.',x:7,y:62,width:40,height:9,color:'#687568',fontSize:14,fontWeight:400},
    {id:'cta',type:'button',label:'Primary button',text:'Explore the collection',x:7,y:77,width:21,height:7,color:'#243329',fill:'#b7d66b',fontSize:12,fontWeight:700},
    {id:'hero-image',type:'image',label:'Hero photography',src:'https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?auto=format&fit=crop&w=1200&q=85',x:59,y:20,width:34,height:66,color:'#d8c8ad',opacity:100,fit:'cover'},
    {id:'tag',type:'text',label:'Image label',text:'BOTANICAL / 01',x:64,y:81,width:24,height:4,color:'#ffffff',fontSize:10,fontWeight:700}
  ]);
  const [viewport,setViewport]=useState(project.viewport||'desktop');
  const [selected,setSelected]=useState('hero');
  const [selectedIds,setSelectedIds]=useState(['hero']);
  const [componentLibrary,setComponentLibrary]=useState(()=>{try{return JSON.parse(localStorage.getItem('arcdesign-component-library')||'[]')}catch{return []}});
  useEffect(()=>{try{localStorage.setItem('arcdesign-component-library',JSON.stringify(componentLibrary))}catch{}},[componentLibrary]);
  const [clipboard,setClipboard]=useState([]);
  const [saved,setSaved]=useState(false);
  const autosaveReady=useRef(false);
  useEffect(()=>{if(!autosaveReady.current){autosaveReady.current=true;return;}const timer=window.setTimeout(()=>{const allPages=pages.map(p=>p.id===activePageId?{...p,elements,background,accent}:p);onSave({...project,name,background,accent,elements,pages:allPages,activePageId,versions,updated:'Autosaved'});setPages(allPages);setSaved(true);},900);return()=>window.clearTimeout(timer);},[elements,name,background,accent,pages,activePageId,versions]);
  const [drag,setDrag]=useState(null);
  const [zoom,setZoom]=useState(100);
  const [designAudit,setDesignAudit]=useState(null);
  const [prototypeMode,setPrototypeMode]=useState(false);
  const [prototypePage,setPrototypePage]=useState(activePageId);
  const [history,setHistory]=useState([]);
  const [future,setFuture]=useState([]);
  const rawSelectedElement=elements.find(el=>String(el.id)===selected);
  const selectedElement=rawSelectedElement?{...rawSelectedElement,...(rawSelectedElement.responsive?.[viewport]||{})}:null;
  const commitElements=next=>{setHistory(items=>[...items.slice(-39),elements]);setFuture([]);setElements(next);};
  const update=(id,patch)=>commitElements(elements.map(el=>String(el.id)===String(id)?(viewport==='desktop'?{...el,...patch}:{...el,responsive:{...(el.responsive||{}),[viewport]:{...(el.responsive?.[viewport]||{}),...patch}}}):el));
  const undo=()=>{if(!history.length)return;setFuture(items=>[elements,...items]);setElements(history[history.length-1]);setHistory(items=>items.slice(0,-1));};
  const redo=()=>{if(!future.length)return;setHistory(items=>[...items,elements]);setElements(future[0]);setFuture(items=>items.slice(1));};
  useEffect(()=>{const handle=e=>{const tag=e.target?.tagName?.toLowerCase();if(['input','textarea','select'].includes(tag)||e.target?.isContentEditable)return;const mod=e.ctrlKey||e.metaKey;if(mod&&e.key.toLowerCase()==='z'){e.preventDefault();e.shiftKey?redo():undo();return;}if(mod&&e.key.toLowerCase()==='a'){e.preventDefault();setSelectedIds(elements.map(el=>String(el.id)));return;}if(mod&&e.key.toLowerCase()==='c'){e.preventDefault();setClipboard(elements.filter(el=>selectedIds.includes(String(el.id))));return;}if(mod&&e.key.toLowerCase()==='v'&&clipboard.length){e.preventDefault();const copies=clipboard.map((el,i)=>({...el,id:'paste-'+Date.now()+'-'+i,x:Math.min(94,(el.x||0)+3),y:Math.min(94,(el.y||0)+3),label:(el.label||'Layer')+' copy'}));commitElements([...elements,...copies]);setSelected(String(copies[0].id));setSelectedIds(copies.map(el=>String(el.id)));return;}if((e.key==='Delete'||e.key==='Backspace')&&selectedIds.length){e.preventDefault();commitElements(elements.filter(el=>!selectedIds.includes(String(el.id))));setSelected('');setSelectedIds([]);return;}if(selectedIds.length&&['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key)){e.preventDefault();const dx=e.key==='ArrowLeft'?-0.5:e.key==='ArrowRight'?0.5:0;const dy=e.key==='ArrowUp'?-0.5:e.key==='ArrowDown'?0.5:0;commitElements(elements.map(el=>selectedIds.includes(String(el.id))?{...el,x:Math.max(0,Math.min(100,(el.x||0)+dx)),y:Math.max(0,Math.min(100,(el.y||0)+dy))}:el));}};window.addEventListener('keydown',handle);return()=>window.removeEventListener('keydown',handle);},[elements,selectedIds,clipboard,history,future]);
  const saveSelectionAsComponent=()=>{const chosen=elements.filter(el=>selectedIds.includes(String(el.id)));if(!chosen.length)return;const minX=Math.min(...chosen.map(el=>el.x||0)),minY=Math.min(...chosen.map(el=>el.y||0));const normalized=chosen.map(el=>({...el,x:(el.x||0)-minX,y:(el.y||0)-minY}));const label=window.prompt('Name this reusable component',chosen.length>1?'Custom component':chosen[0].label||'Custom component');if(!label?.trim())return;setComponentLibrary(items=>[{id:'component-'+Date.now(),name:label.trim(),elements:normalized,createdAt:new Date().toISOString()},...items].slice(0,40));setAiMessage('Saved '+label.trim()+' to your personal component library.');};
  const insertSavedComponent=component=>{const stamp=Date.now();const copies=component.elements.map((el,i)=>({...el,id:'library-'+stamp+'-'+i,x:Math.min(96,(el.x||0)+8),y:Math.min(96,(el.y||0)+8),label:el.label||component.name}));commitElements([...elements,...copies]);setSelected(String(copies[0]?.id||''));setSelectedIds(copies.map(el=>String(el.id)));};
  const add=(type)=>{
    const id='layer-'+Date.now();
    const layer={id,type,label:type==='text'?'Text layer':type==='image'?'Image layer':type==='button'?'Button':'Shape',text:type==='text'?'Edit this text':type==='button'?'Button label':'',x:38,y:42,width:type==='image'?28:type==='button'?20:22,height:type==='image'?25:type==='button'?7:12,color:'#263329',fill:accent,fontSize:18,fontWeight:600,opacity:100,fit:'cover',src:''};
    commitElements([...elements,layer]);setSelected(String(id));
  };

  const [pages,setPages]=useState(()=>Array.isArray(project.pages)&&project.pages.length?project.pages:[{id:'page-1',name:'Page 1',elements,background:project.background||'#f5f1e9',accent:project.accent||'#b7d66b'}]);
  const [activePageId,setActivePageId]=useState(()=>project.activePageId||project.pages?.[0]?.id||'page-1');
  const switchPage=(page)=>{setPages(items=>items.map(p=>p.id===activePageId?{...p,elements,background,accent}:p));setActivePageId(page.id);setElements(page.elements||[]);setBackground(page.background||background);setAccent(page.accent||accent);setSelected('');setSelectedIds([]);setHistory([]);setFuture([]);};
  const addPage=()=>{const page={id:'page-'+Date.now(),name:'Page '+(pages.length+1),elements:[],background,accent};setPages(items=>[...items.map(p=>p.id===activePageId?{...p,elements,background,accent}:p),page]);setActivePageId(page.id);setElements([]);setSelected('');setSelectedIds([]);setHistory([]);setFuture([]);};
  const renamePage=(id,value)=>setPages(items=>items.map(p=>p.id===id?{...p,name:value}:p));
  const deletePage=()=>{if(pages.length<2)return;const remaining=pages.filter(p=>p.id!==activePageId);const target=remaining[0];setPages(remaining);setActivePageId(target.id);setElements(target.elements||[]);setBackground(target.background||background);setAccent(target.accent||accent);setSelected('');setSelectedIds([]);setHistory([]);setFuture([]);};
  const [aiCommand,setAiCommand]=useState('');
  const [versions,setVersions]=useState(()=>Array.isArray(project.versions)?project.versions:[]);
  const createVersion=()=>{const snapshot={id:'version-'+Date.now(),label:'Version '+(versions.length+1),createdAt:new Date().toISOString(),name,background,accent,elements:JSON.parse(JSON.stringify(elements)),pages:JSON.parse(JSON.stringify(pages))};setVersions(items=>[snapshot,...items].slice(0,30));setAiMessage('Version saved to this project.');};
  const restoreVersion=version=>{setName(version.name);setBackground(version.background);setAccent(version.accent);setElements(version.elements||[]);if(version.pages?.length)setPages(version.pages);setSelected('');setSelectedIds([]);setHistory([]);setFuture([]);setAiMessage('Restored '+version.label+'. Save the project to keep this version.');};
  const [aiBusy,setAiBusy]=useState(false);
  const [aiMessage,setAiMessage]=useState('');
  const runCanvasAI=async()=>{
    const command=aiCommand.trim();
    if(!command||aiBusy)return;
    if(!isSupabaseConfigured){setAiMessage('AI generation needs the Supabase connection and Gemini function setup.');return;}
    setAiBusy(true);setAiMessage('Arc AI is updating your editable layers…');
    try{
      const {data:{session}}=await supabase.auth.getSession();
      if(!session)throw new Error('Please sign in again to use AI editing.');
      const currentDesign={name,background,accent,elements};
      const {data,error}=await supabase.functions.invoke('generate-design',{body:{prompt:command,currentDesign,mode:'refine',viewport}});
      if(error)throw error;
      if(!data?.design)throw new Error(data?.error||'AI did not return an updated design.');
      const d=data.design,stamp=Date.now();
      const returned=Array.isArray(d.elements)?d.elements.map((el,i)=>({...el,id:el.id||'ai-'+stamp+'-'+i})): [];
      const nextMap=new Map(elements.map(el=>[String(el.id),el]));
      returned.forEach(el=>{const prior=nextMap.get(String(el.id));nextMap.set(String(el.id),prior?{...prior,...el}:el);});
      if(d.title){const target=elements.find(el=>el.type==='text'&&/hero heading|headline|title/i.test(el.label||''));if(target)nextMap.set(String(target.id),{...nextMap.get(String(target.id)),text:d.title});else nextMap.set('ai-'+stamp+'-title',{id:'ai-'+stamp+'-title',type:'text',label:'Hero heading',text:d.title,x:7,y:27,width:48,height:22,color:d.textColor||'#f3f6f1',fontSize:44,fontWeight:750});}
      if(d.subtitle){const target=elements.find(el=>el.type==='text'&&/description|support|subtitle|copy/i.test(el.label||''));if(target)nextMap.set(String(target.id),{...nextMap.get(String(target.id)),text:d.subtitle});else nextMap.set('ai-'+stamp+'-copy',{id:'ai-'+stamp+'-copy',type:'text',label:'Supporting copy',text:d.subtitle,x:7,y:52,width:42,height:10,color:d.textColor||'#aab9ad',fontSize:15,fontWeight:400});}
      const next=[...nextMap.values()];
      commitElements(next);setName(d.name||name);setBackground(d.background||background);setAccent(d.accent||accent);setSelected(next[0]?.id||'');setSelectedIds(next[0]?[String(next[0].id)]:[]);setAiMessage('Updated while preserving existing layers. Every item remains editable.');setAiCommand('');
    }catch(err){setAiMessage(err?.message||'AI editing failed. Please try again.');}
    finally{setAiBusy(false);}
  };

  const insertBlock=(kind)=>{
    const makeId=()=> 'block-'+Date.now()+'-'+Math.random().toString(36).slice(2,6);
    const txt=(label,value,x,y,width,height,fontSize=16,color='#263329',fontWeight=600)=>({id:makeId(),type:'text',label,text:value,x,y,width,height,fontSize,color,fontWeight});
    let block=[];
    if(kind==='navbar') block=[txt('Brand','ARC / STUDIO',5,5,28,6,18),txt('Navigation','Work     Services     About     Contact',55,6,40,5,12,'#526052')];
    if(kind==='hero') block=[txt('Eyebrow','DESIGN THAT MOVES YOU',7,20,48,5,11,'#71806b',700),txt('Hero heading','Make room for better ideas.',7,28,54,14,42,'#263329',800),txt('Hero description','A thoughtful digital experience, built around your next big idea.',7,48,46,9,15,'#687568',400),{id:makeId(),type:'button',label:'Hero CTA',text:'Explore now',x:7,y:65,width:20,height:7,color:'#243329',fill:accent,fontSize:12,fontWeight:700}];
    if(kind==='features') block=[txt('Section title','Everything you need to move forward.',6,8,75,9,25),...['Strategy','Design','Development'].map((v,i)=>({id:makeId(),type:'shape',label:v+' card',x:6+i*30,y:30,width:27,height:42,fill:['#dce9cf','#e7e3d5','#d5e5df'][i]})),...['Clear direction','Made with care','Built to scale'].map((v,i)=>txt('Feature '+(i+1),v,8+i*30,43,23,8,15))];
    if(kind==='testimonial') block=[txt('Quote','The process felt effortless, and the result feels unmistakably us.',9,27,70,18,25),txt('Attribution','ALEX MORGAN / FOUNDER',9,53,50,6,11,'#71806b',700)];
    if(kind==='pricing') block=[txt('Pricing title','Simple plans. Room to grow.',7,10,70,9,27),...['Starter · $12','Studio · $29','Team · $59'].map((v,i)=>txt('Plan '+(i+1),v,7+i*30,35,27,16,17))];
    if(kind==='footer') block=[txt('Footer brand','ARC / STUDIO',6,78,30,6,17),txt('Footer links','Instagram     LinkedIn     Contact',52,79,43,5,11,'#526052')];
    commitElements([...elements,...block]);setSelected(String(block[0].id));
  };
  const distributeSelection=axis=>{const chosen=elements.filter(el=>selectedIds.includes(String(el.id))).sort((a,b)=>(axis==='horizontal'?(a.x||0):(a.y||0))-(axis==='horizontal'?(b.x||0):(b.y||0)));if(chosen.length<3)return;const start=axis==='horizontal'?(chosen[0].x||0):(chosen[0].y||0);const last=chosen[chosen.length-1];const end=axis==='horizontal'?(last.x||0)+(last.width||0):(last.y||0)+(last.height||0);const total=chosen.reduce((sum,el)=>sum+(axis==='horizontal'?(el.width||0):(el.height||0)),0);const gap=(end-start-total)/(chosen.length-1);let cursor=start;const positions=new Map();chosen.forEach(el=>{positions.set(String(el.id),cursor);cursor+=(axis==='horizontal'?(el.width||0):(el.height||0))+gap;});commitElements(elements.map(el=>{const pos=positions.get(String(el.id));return pos===undefined?el:{...el,...(axis==='horizontal'?{x:pos}:{y:pos})};}));};
  const alignSelection=(axis)=>{const chosen=elements.filter(el=>selectedIds.includes(String(el.id)));if(chosen.length<2)return;const minX=Math.min(...chosen.map(el=>el.x||0)),minY=Math.min(...chosen.map(el=>el.y||0)),maxX=Math.max(...chosen.map(el=>(el.x||0)+(el.width||0))),maxY=Math.max(...chosen.map(el=>(el.y||0)+(el.height||0)));commitElements(elements.map(el=>{if(!selectedIds.includes(String(el.id)))return el;const patch=axis==='left'?{x:minX}:axis==='top'?{y:minY}:axis==='center'?{x:(minX+maxX-(el.width||0))/2}:axis==='middle'?{y:(minY+maxY-(el.height||0))/2}:{};return {...el,...patch};}));};
  const exportHtml=()=>{const esc=s=>String(s??'').replace(/[&<>"]/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[ch]));const nodes=elements.filter(el=>!el.hidden).map(el=>{const style='position:absolute;left:'+(el.x||0)+'%;top:'+(el.y||0)+'%;width:'+(el.width||10)+'%;height:'+(el.height||8)+'%;opacity:'+((el.opacity??100)/100)+';box-sizing:border-box;';if(el.type==='image')return '<img alt="'+esc(el.label)+'" src="'+esc(el.src||'')+'" style="'+style+'object-fit:'+(el.fit||'cover')+';border-radius:8px">';const bg=['shape','circle','button'].includes(el.type)?'background:'+(el.fill||accent)+';':'';const radius=el.type==='circle'?'50%':el.type==='button'?'999px':'8px';return '<div style="'+style+bg+'border-radius:'+radius+';color:'+esc(el.color||'#263329')+';font-size:'+(el.fontSize||16)+'px;font-weight:'+(el.fontWeight||500)+';white-space:pre-wrap;display:flex;align-items:center;padding:4px">'+esc(el.text||'')+'</div>';}).join('');const html='<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+esc(name)+'</title><style>*{box-sizing:border-box}body{margin:0;font-family:Inter,Arial,sans-serif}.artboard{position:relative;width:min(100vw,1440px);aspect-ratio:16/10;margin:auto;overflow:hidden;background:'+esc(background)+'}</style></head><body><main class="artboard">'+nodes+'</main></body></html>';const url=URL.createObjectURL(new Blob([html],{type:'text/html'}));const a=document.createElement('a');a.href=url;a.download=(name||'arcdesign').replace(/[^a-z0-9-_]/gi,'-')+'.html';a.click();URL.revokeObjectURL(url);};
  const exportReact=()=>{const esc=s=>String(s??'').replace(/[&<>"]/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[ch]));const nodes=elements.filter(el=>!el.hidden).map((el,i)=>{const style={position:'absolute',left:(el.x||0)+'%',top:(el.y||0)+'%',width:(el.width||10)+'%',height:(el.height||8)+'%',opacity:(el.opacity??100)/100,boxSizing:'border-box',color:el.color||'#263329',fontSize:(el.fontSize||16)+'px',fontWeight:el.fontWeight||500,whiteSpace:'pre-wrap',display:'flex',alignItems:'center',padding:4,borderRadius:el.type==='circle'?'50%':el.type==='button'?'999px':8,...(['shape','circle','button'].includes(el.type)?{background:el.fill||accent}:{})};if(el.type==='image')return '    <img key="'+i+'" alt="'+esc(el.label)+'" src="'+esc(el.src||'')+'" style={{...'+JSON.stringify(style)+',objectFit:"'+(el.fit||'cover')+'"}} />';return '    <div key="'+i+'" style={'+JSON.stringify(style)+'}> '+esc(el.text||'')+' </div>';}).join('\n');const source="import React from 'react';\n\nexport default function "+(name.replace(/[^a-z0-9]/gi,'')||'ArcDesignPage')+"(){\n  return (\n    <main style={{position:'relative',width:'min(100%,1440px)',aspectRatio:'16 / 10',margin:'0 auto',overflow:'hidden',background:'"+background+"',fontFamily:'Inter,Arial,sans-serif'}}>\n"+nodes+"\n    </main>\n  );\n}\n";const url=URL.createObjectURL(new Blob([source],{type:'text/javascript'}));const a=document.createElement('a');a.href=url;a.download=(name||'arcdesign').replace(/[^a-z0-9-_]/gi,'-')+'.jsx';a.click();URL.revokeObjectURL(url);};
  const exportPng=async()=>{
    const canvas=document.createElement('canvas');canvas.width=1440;canvas.height=900;
    const ctx=canvas.getContext('2d');ctx.fillStyle=background;ctx.fillRect(0,0,1440,900);
    for(const el of elements.filter(item=>!item.hidden)){
      const x=(el.x||0)*14.4,y=(el.y||0)*9,w=(el.width||10)*14.4,h=(el.height||8)*9;
      ctx.globalAlpha=(el.opacity??100)/100;
      if(el.type==='image'&&el.src){try{const img=new Image();img.crossOrigin='anonymous';img.src=el.src;await new Promise((resolve,reject)=>{img.onload=resolve;img.onerror=reject});ctx.drawImage(img,x,y,w,h);}catch{ctx.fillStyle='#9aa79a';ctx.fillRect(x,y,w,h);}}
      else if(['shape','circle','button'].includes(el.type)){ctx.fillStyle=el.fill||accent;if(el.type==='circle'){ctx.beginPath();ctx.ellipse(x+w/2,y+h/2,w/2,h/2,0,0,Math.PI*2);ctx.fill();}else{ctx.beginPath();ctx.roundRect(x,y,w,h,el.type==='button'?h/2:8);ctx.fill();}}
      else{ctx.fillStyle=el.color||'#263329';ctx.font=(el.fontWeight||500)+' '+(el.fontSize||16)+'px Arial';String(el.text||'').split('\\n').forEach((line,i)=>ctx.fillText(line,x,y+(el.fontSize||16)*(i+1),w));}
    }
    ctx.globalAlpha=1;const a=document.createElement('a');a.href=canvas.toDataURL('image/png');a.download=(name||'arcdesign').replace(/[^a-z0-9-_]/gi,'-')+'.png';a.click();
  };
  const exportProjectFile=()=>{const snapshot={format:'arcdesign-project',version:1,project:{...project,name,background,accent,elements,pages,activePageId,versions}};const url=URL.createObjectURL(new Blob([JSON.stringify(snapshot,null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download=(name||'arcdesign').replace(/[^a-z0-9-_]/gi,'-')+'.arcdesign.json';a.click();URL.revokeObjectURL(url);};
  const importProjectFile=file=>{if(!file)return;const reader=new FileReader();reader.onload=()=>{try{const parsed=JSON.parse(String(reader.result));const p=parsed.project||parsed;if(parsed.format!=='arcdesign-project'&&!Array.isArray(p.elements))throw new Error('This file is not a valid ArcDesign project.');if(!Array.isArray(p.elements))throw new Error('Project layers are missing.');if(!window.confirm('Replace the current canvas with the imported project?'))return;setName(p.name||'Imported design');setBackground(p.background||'#f5f1e9');setAccent(p.accent||'#b7d66b');setElements(p.elements);if(Array.isArray(p.pages)&&p.pages.length){setPages(p.pages);setActivePageId(p.activePageId||p.pages[0].id);}setVersions(Array.isArray(p.versions)?p.versions:[]);setSelected('');setSelectedIds([]);setHistory([]);setFuture([]);setAiMessage('Project imported. Save to add it to your workspace.');}catch(err){setAiMessage(err.message||'Could not import this project file.');}};reader.readAsText(file);};
  const exportSvg=()=>{
    const esc=s=>String(s??'').replace(/[&<>"]/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[ch]));
    const nodes=elements.filter(el=>!el.hidden).map(el=>{
      const x=(el.x||0)*14.4,y=(el.y||0)*9,w=(el.width||10)*14.4,h=(el.height||8)*9,fill=esc(el.fill||el.color||accent);
      if(el.type==='shape'||el.type==='circle'||el.type==='button') return '<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+(el.type==='circle'?Math.min(w,h)/2:el.type==='button'?h/2:8)+'" fill="'+fill+'" opacity="'+((el.opacity??100)/100)+'"/>';
      if(el.type==='image'&&el.src&&!el.src.startsWith('data:')) return '<image href="'+esc(el.src)+'" x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" preserveAspectRatio="xMidYMid slice"/>';
      if(el.type==='image') return '';
      return '<text x="'+x+'" y="'+(y+(el.fontSize||16))+'" fill="'+esc(el.color||'#263329')+'" font-size="'+(el.fontSize||16)+'" font-weight="'+(el.fontWeight||500)+'">'+esc(el.text)+'</text>';
    }).join('');
    const svg='<svg xmlns="http://www.w3.org/2000/svg" width="1440" height="900" viewBox="0 0 1440 900"><rect width="1440" height="900" fill="'+esc(background)+'"/>'+nodes+'</svg>';
    const url=URL.createObjectURL(new Blob([svg],{type:'image/svg+xml'}));const a=document.createElement('a');a.href=url;a.download=(name||'arcdesign').replace(/[^a-z0-9-_]/gi,'-')+'.svg';a.click();URL.revokeObjectURL(url);
  };
  const save=()=>{const allPages=pages.map(p=>p.id===activePageId?{...p,elements,background,accent}:p);onSave({...project,name,background,accent,elements,pages:allPages,activePageId,versions,updated:'Saved just now'});setPages(allPages);setSaved(true);window.setTimeout(()=>setSaved(false),1600)};
  const onPointerDown=(event,el)=>{
    event.stopPropagation();if(event.shiftKey){setSelectedIds(ids=>ids.includes(String(el.id))?ids.filter(id=>id!==String(el.id)):[...ids,String(el.id)]);}else if(!selectedIds.includes(String(el.id))){setSelectedIds([String(el.id)]);}setSelected(String(el.id));
    const rect=event.currentTarget.parentElement.getBoundingClientRect();
    setHistory(items=>[...items.slice(-39),elements]);setFuture([]);
    const active={...el,...(el.responsive?.[viewport]||{})};setDrag({mode:'move',id:el.id,x:event.clientX,y:event.clientY,left:active.x,top:active.y,rect});
    event.currentTarget.setPointerCapture?.(event.pointerId);
  };
  const onPointerMove=event=>{
    if(!drag)return;
    const activeLayer=elements.find(el=>String(el.id)===String(drag.id));if(!activeLayer)return;const dx=(event.clientX-drag.x)/drag.rect.width*100,dy=(event.clientY-drag.y)/drag.rect.height*100;if(drag.mode==='resize'){const left=drag.corner.includes('w')?Math.max(0,Math.min(drag.left+drag.width-2,drag.left+dx)):drag.left;const top=drag.corner.includes('n')?Math.max(0,Math.min(drag.top+drag.height-2,drag.top+dy)):drag.top;const width=Math.max(2,Math.min(100-left,drag.width+(drag.corner.includes('w')?-dx:dx)));const height=Math.max(2,Math.min(100-top,drag.height+(drag.corner.includes('n')?-dy:dy)));const patch={x:left,y:top,width,height};setElements(items=>items.map(el=>String(el.id)===String(drag.id)?(viewport==='desktop'?{...el,...patch}:{...el,responsive:{...(el.responsive||{}),[viewport]:{...(el.responsive?.[viewport]||{}),...patch}}}):el));return;}const activeLayout={...activeLayer,...(activeLayer?.responsive?.[viewport]||{})};const rawX=Math.max(0,Math.min(96,drag.left+(event.clientX-drag.x)/drag.rect.width*100)),rawY=Math.max(0,Math.min(96,drag.top+(event.clientY-drag.y)/drag.rect.height*100));
    const x=Math.round(rawX*2)/2,y=Math.round(rawY*2)/2;
    setElements(items=>items.map(el=>String(el.id)===String(drag.id)?(viewport==='desktop'?{...el,x,y}:{...el,responsive:{...(el.responsive||{}),[viewport]:{...(el.responsive?.[viewport]||{}),x,y}}}):el));
  };
  const setResponsiveVisibility=(device,visible)=>{const ids=new Set(selectedIds);commitElements(elements.map(el=>ids.has(String(el.id))?{...el,visibleOn:{...(el.visibleOn||{desktop:true,tablet:true,mobile:true}),[device]:visible}}:el));};
  const goToPrototypePage=id=>{const page=pages.find(p=>p.id===id);if(!page)return;setPrototypePage(id);setElements(page.elements||[]);setBackground(page.background||background);setAccent(page.accent||accent);setActivePageId(id);setSelected('');setSelectedIds([]);};
  const exportPdf=()=>{const visible=elements.filter(el=>!el.hidden).map(el=>{const s='position:absolute;left:'+(el.x||0)+'%;top:'+(el.y||0)+'%;width:'+(el.width||10)+'%;height:'+(el.height||8)+'%;color:'+(el.color||'#263329')+';font-size:'+(el.fontSize||16)+'px;font-weight:'+(el.fontWeight||500)+';';if(el.type==='image')return '<img src="'+String(el.src||'').replace(/"/g,'&quot;')+'" style="'+s+'object-fit:cover">';return '<div style="'+s+'">'+String(el.text||'').replace(/[&<>]/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[ch]))+'</div>';}).join('');const w=window.open('','_blank');if(!w){setAiMessage('Allow pop-ups to print or save this design as PDF.');return;}w.document.write('<!doctype html><html><head><title>'+name+'</title><style>@page{size:A4 landscape;margin:10mm}body{margin:0;font-family:Arial}.page{position:relative;width:100%;aspect-ratio:16/10;background:'+background+';overflow:hidden}</style></head><body><main class="page">'+visible+'</main><script>window.onload=()=>window.print()<\\/script></body></html>');w.document.close();};
  const runDesignAudit=()=>{const issues=[];elements.forEach(el=>{const v={...el,...(el.responsive?.[viewport]||{})};if((v.x||0)<0||(v.y||0)<0||(v.x||0)+(v.width||0)>100||(v.y||0)+(v.height||0)>100)issues.push((v.label||'Layer')+' extends beyond the artboard.');if(el.type==='image'&&!v.src)issues.push((v.label||'Image')+' has no image source.');if((v.opacity??100)<35&&!v.hidden)issues.push((v.label||'Layer')+' has very low visibility.');if((el.type==='text'||el.type==='button')&&!String(v.text||'').trim())issues.push((v.label||'Text layer')+' has empty content.');});if(!elements.some(el=>el.type==='button'))issues.push('No call-to-action button found.');setDesignAudit(issues);};
  const reorderLayer=(id,direction)=>{const from=elements.findIndex(el=>String(el.id)===String(id)),to=Math.max(0,Math.min(elements.length-1,from+direction));if(from<0||from===to)return;const next=[...elements],item=next.splice(from,1)[0];next.splice(to,0,item);commitElements(next);};
  const groupSelection=()=>{if(selectedIds.length<2)return;const groupId='group-'+Date.now();commitElements(elements.map(el=>selectedIds.includes(String(el.id))?{...el,groupId}:el));};
  const ungroupSelection=()=>{const ids=new Set(selectedIds);commitElements(elements.map(el=>ids.has(String(el.id))?(({groupId,...rest})=>rest)(el):el));};
  const applyAutoLayout=axis=>{const chosen=elements.filter(el=>selectedIds.includes(String(el.id))).sort((a,b)=>(axis==='horizontal'?(a.x||0):(a.y||0))-(axis==='horizontal'?(b.x||0):(b.y||0)));if(chosen.length<2)return;const gap=2;let cursor=axis==='horizontal'?Math.min(...chosen.map(el=>el.x||0)):Math.min(...chosen.map(el=>el.y||0));const positions=new Map();chosen.forEach(el=>{positions.set(String(el.id),cursor);cursor+=(axis==='horizontal'?(el.width||0):(el.height||0))+gap;});commitElements(elements.map(el=>{const pos=positions.get(String(el.id));return pos===undefined?el:{...el,...(axis==='horizontal'?{x:pos,layoutAxis:axis,layoutGap:gap}:{y:pos,layoutAxis:axis,layoutGap:gap})};}));};
  const resizeStart=(event,el,corner)=>{event.stopPropagation();event.preventDefault();const rect=event.currentTarget.parentElement.parentElement.getBoundingClientRect();const shown={...el,...(el.responsive?.[viewport]||{})};setHistory(items=>[...items.slice(-39),elements]);setFuture([]);setDrag({mode:'resize',corner,id:el.id,x:event.clientX,y:event.clientY,left:shown.x||0,top:shown.y||0,width:shown.width||20,height:shown.height||10,rect});};
  const upload=(id,file)=>{
    if(!file||!file.type.startsWith('image/'))return;
    const reader=new FileReader();reader.onload=()=>update(id,{src:String(reader.result),label:file.name||'Image'});reader.readAsDataURL(file);
  };
  return <div className="editor-shell arc-editor-v2">
    <header className="editor-topbar"><button className="editor-back" onClick={onBack}>← <span>Workspace</span></button><div className="editor-docname"><span className="editor-live-dot"/><input value={name} aria-label="Canvas name" onChange={e=>setName(e.target.value)}/></div><div className="editor-actions"><span className="editor-saved">{saved?'Saved':'Local draft'}</span><button className="editor-save" onClick={save}><Download size={15}/> Save</button></div></header>
    <div className="arc-ai-editbar"><div className="arc-ai-editbar-label"><Sparkles size={15}/><span>AI EDIT</span></div><input value={aiCommand} onChange={e=>setAiCommand(e.target.value)} onKeyDown={e=>e.key==="Enter"&&runCanvasAI()} placeholder="Tell Arc AI what to change… e.g. make this a mobile-first landing page"/><button onClick={runCanvasAI} disabled={!aiCommand.trim()||aiBusy}>{aiBusy?"Working…":"Apply command"} <ArrowUpRight size={14}/></button>{aiMessage&&<small>{aiMessage}</small>}</div><div className="editor-layout">
      <aside className="editor-tools"><div className="editor-tools-label">BUILD</div><button onClick={()=>add('text')}><Type/> Text</button><button onClick={()=>add('button')}><MousePointer2/> Button</button><button onClick={()=>add('shape')}><Square/> Shape</button><button onClick={()=>add('circle')}><Circle/> Circle</button><button onClick={()=>add('image')}><ImageIcon/> Image</button><div className="editor-tools-label editor-layers-label">COMPONENTS</div>{[['navbar','Navbar'],['hero','Hero section'],['features','Feature cards'],['testimonial','Testimonial'],['pricing','Pricing row'],['footer','Footer']].map(([kind,label])=><button key={kind} onClick={()=>insertBlock(kind)}><Layers3/> {label}</button>)}<div className="editor-tools-label editor-layers-label">MY COMPONENTS · {componentLibrary.length}</div>{componentLibrary.map(component=><div className="arc-library-item" key={component.id}><button onClick={()=>insertSavedComponent(component)}><Layers3/> {component.name}</button><button className="arc-library-remove" onClick={()=>setComponentLibrary(items=>items.filter(item=>item.id!==component.id))}>×</button></div>)}<div className="editor-tools-label editor-layers-label">LAYERS · {elements.length}</div>{elements.map((el,index)=><div className={'arc-layer-row '+(selectedIds.includes(String(el.id))?'chosen':'')} key={el.id}><button onClick={()=>{setSelected(String(el.id));setSelectedIds([String(el.id)])}}>{el.type==='image'?<ImageIcon/>:el.type==='circle'?<Circle/>:el.type==='button'?<MousePointer2/>:el.type==='text'?<Type/>:<Square/>}{el.label||el.type}</button><button title='Move layer up' disabled={index===elements.length-1} onClick={()=>reorderLayer(el.id,1)}>↑</button><button title='Move layer down' disabled={index===0} onClick={()=>reorderLayer(el.id,-1)}>↓</button></div>)}</aside>
      <main className="editor-stage">{prototypeMode&&<div className="arc-prototype-bar"><b>Prototype preview</b><select value={prototypePage} onChange={e=>goToPrototypePage(e.target.value)}>{pages.map(p=><option key={p.id} value={p.id}>{p.name}</option>)}</select><button onClick={()=>setPrototypeMode(false)}>Exit preview</button></div>}<div className="editor-stage-head"><div className="arc-page-tabs">{pages.map(page=><button key={page.id} className={page.id===activePageId?"active":""} onClick={()=>switchPage(page)}>{page.name}</button>)}<button className="arc-page-add" onClick={addPage}>+ Page</button>{pages.length>1&&<button className="arc-page-delete" onClick={deletePage} title="Delete current page">×</button>}</div><span>ARTBOARD / {viewport==="desktop"?"1440":viewport==="tablet"?"768":"390"} × {viewport==="mobile"?"844":"900"}</span><div className="arc-editor-history"><button title="Desktop" onClick={()=>setViewport("desktop")}><Monitor size={14}/></button><button title="Tablet" onClick={()=>setViewport("tablet")}><Tablet size={14}/></button><button title="Mobile" onClick={()=>setViewport("mobile")}><Smartphone size={14}/></button><button title="Undo" disabled={!history.length} onClick={undo}><Undo2 size={14}/></button><button title="Redo" disabled={!future.length} onClick={redo}><Redo2 size={14}/></button><button title="Export SVG" onClick={exportSvg}><Download size={14}/></button><button title="Export HTML" onClick={exportHtml}><Code2 size={14}/></button><button title="Export React JSX" onClick={exportReact}><Code2 size={14}/></button><button title="Export PNG" onClick={exportPng}><ImageIcon size={14}/></button><button title="Export project backup" onClick={exportProjectFile}><Folder size={14}/></button><label className="arc-import-project" title="Import project backup">↥<input type="file" accept=".json,.arcdesign.json,application/json" onChange={e=>{importProjectFile(e.target.files?.[0]);e.target.value="";}}/></label><button title="Save version" onClick={createVersion}><History size={14}/></button><button title="Export PDF" onClick={exportPdf}>PDF</button><button title={prototypeMode?'Exit prototype':'Preview prototype'} onClick={()=>setPrototypeMode(v=>!v)}><Play size={14}/></button><span>{selectedIds.length>1?selectedIds.length+' selected':elements.length+' layers'}</span></div></div><div className="editor-canvas-wrap arc-editor-canvas-wrap"><div className={"editor-canvas arc-editor-canvas arc-viewport-"+viewport} style={{background,transform:`scale(${zoom/100})`,transformOrigin:'top center'}} onPointerMove={onPointerMove} onPointerUp={()=>setDrag(null)} onPointerCancel={()=>setDrag(null)} onClick={()=>setSelected('')}>
        {elements.map(el=>{
          const isSelected=selected===String(el.id);const shown={...el,...(el.responsive?.[viewport]||{})};
          const visible=shown.visibleOn?.[viewport]??true;const style={left:(shown.x??5)+'%',top:(shown.y??5)+'%',width:(shown.width??20)+'%',height:(shown.height??10)+'%',color:shown.color||'#263329',opacity:shown.hidden||!visible?0:(shown.opacity??100)/100,fontSize:(shown.fontSize||16)+'px',fontWeight:shown.fontWeight||500,fontFamily:shown.fontFamily||'Inter',lineHeight:shown.lineHeight||1.3,letterSpacing:(shown.letterSpacing||0)+'px',textAlign:shown.textAlign||'left',background:el.type==='shape'||el.type==='circle'?(shown.fill||shown.color||accent):'transparent',borderRadius:el.type==='circle'?'50%':el.type==='button'?'999px':(shown.radius===0?'0':'8px'),objectFit:shown.fit||'cover'};
          return <div key={el.id} className={'arc-v2-layer arc-v2-'+el.type+(isSelected?' is-selected':'')+(selectedIds.includes(String(el.id))?' is-multi-selected':'')} style={style} onPointerDown={e=>!el.locked&&onPointerDown(e,el)} onClick={e=>{e.stopPropagation();if(prototypeMode&&shown.targetPageId){goToPrototypePage(shown.targetPageId);return;}if(prototypeMode)return;if(e.shiftKey){setSelectedIds(ids=>ids.includes(String(el.id))?ids.filter(id=>id!==String(el.id)):[...ids,String(el.id)]);}else{setSelectedIds([String(el.id)]);}setSelected(String(el.id))}}>{isSelected&&<><button className='arc-resize-handle nw' onPointerDown={e=>resizeStart(e,el,'nw')}/><button className='arc-resize-handle ne' onPointerDown={e=>resizeStart(e,el,'ne')}/><button className='arc-resize-handle sw' onPointerDown={e=>resizeStart(e,el,'sw')}/><button className='arc-resize-handle se' onPointerDown={e=>resizeStart(e,el,'se')}/></>}{el.type==='image'?(shown.src?<img src={shown.src} alt={shown.label||'Design image'} draggable="false"/>:<span className="arc-v2-image-empty">Select image in properties</span>):el.type==='text'?<span>{shown.text}</span>:el.type==='button'?<span>{shown.text||'Button'}</span>:null}</div>;
        })}
      </div></div><p className="editor-hint">Shift-click to multi-select · Ctrl/Cmd+A select all · Ctrl/Cmd+C/V copy/paste · Arrow keys nudge · Delete removes selection.</p></main>
      <aside className="editor-inspector"><div className="editor-inspector-head">Properties <small>{selectedIds.length>1?selectedIds.length+' layers selected':selectedElement?.label||'Artboard'}</small></div>{versions.length>0&&<div className="arc-version-control"><label>VERSION HISTORY</label><select defaultValue="" onChange={e=>{const v=versions.find(item=>item.id===e.target.value);if(v&&window.confirm('Restore '+v.label+'? Unsaved changes will be replaced.'))restoreVersion(v);e.target.value='';}}><option value="" disabled>Restore a saved version…</option>{versions.map(v=><option key={v.id} value={v.id}>{v.label} · {new Date(v.createdAt).toLocaleString()}</option>)}</select></div>}{selectedIds.length>0&&<div className="arc-layer-actions"><button onClick={saveSelectionAsComponent}>Save as component</button>{selectedIds.length>1&&<><button onClick={groupSelection}>Group</button><button onClick={ungroupSelection}>Ungroup</button><button onClick={()=>applyAutoLayout('horizontal')}>Auto layout H</button><button onClick={()=>applyAutoLayout('vertical')}>Auto layout V</button><button onClick={()=>alignSelection('left')}>Align left</button><button onClick={()=>alignSelection('top')}>Align top</button><button onClick={()=>alignSelection('center')}>Center</button><button onClick={()=>alignSelection('middle')}>Middle</button><button onClick={()=>distributeSelection('horizontal')} disabled={selectedIds.length<3}>Distribute H</button><button onClick={()=>distributeSelection('vertical')} disabled={selectedIds.length<3}>Distribute V</button></>}</div>}
        {selectedElement?<><label>LAYER NAME</label><input className="editor-property-input" value={selectedElement.label||''} onChange={e=>update(selectedElement.id,{label:e.target.value})}/><div className="arc-layer-actions"><button onClick={()=>{const id='layer-'+Date.now();commitElements([...elements,{...selectedElement,id,label:(selectedElement.label||'Layer')+' copy',x:Math.min(94,(selectedElement.x||0)+3),y:Math.min(94,(selectedElement.y||0)+3)}]);setSelected(String(id));}}>Duplicate</button><button onClick={()=>update(selectedElement.id,{hidden:!selectedElement.hidden})}>{selectedElement.hidden?'Show':'Hide'}</button><button onClick={()=>update(selectedElement.id,{locked:!selectedElement.locked})}>{selectedElement.locked?'Unlock':'Lock'}</button></div>{(selectedElement.type==='text'||selectedElement.type==='button')&&<><label>CONTENT</label><textarea rows={3} value={selectedElement.text||''} onChange={e=>update(selectedElement.id,{text:e.target.value})}/><label>FONT SIZE</label><input className="editor-property-input" type="number" min="8" max="100" value={selectedElement.fontSize||16} onChange={e=>update(selectedElement.id,{fontSize:Number(e.target.value)})}/><label>FONT FAMILY</label><select value={selectedElement.fontFamily||'Inter'} onChange={e=>update(selectedElement.id,{fontFamily:e.target.value})}><option>Inter</option><option>Arial</option><option>Georgia</option><option>Manrope</option><option>DM Sans</option><option>Space Grotesk</option><option>Playfair Display</option></select><label>LINE HEIGHT</label><input className="editor-property-input" type="number" min="0.8" max="3" step="0.1" value={selectedElement.lineHeight||1.3} onChange={e=>update(selectedElement.id,{lineHeight:Number(e.target.value)})}/><label>LETTER SPACING</label><input className="editor-property-input" type="number" min="-5" max="20" step="0.5" value={selectedElement.letterSpacing||0} onChange={e=>update(selectedElement.id,{letterSpacing:Number(e.target.value)})}/><label>TEXT ALIGNMENT</label><select value={selectedElement.textAlign||'left'} onChange={e=>update(selectedElement.id,{textAlign:e.target.value})}><option>left</option><option>center</option><option>right</option></select><label>FONT WEIGHT</label><select value={selectedElement.fontWeight||500} onChange={e=>update(selectedElement.id,{fontWeight:Number(e.target.value)})}><option value="400">Regular</option><option value="500">Medium</option><option value="600">Semibold</option><option value="700">Bold</option><option value="800">Extra bold</option></select></>}{selectedElement.type==='image'&&<><label>IMAGE FILE</label><input className="editor-file-input" type="file" accept="image/*" onChange={e=>upload(selectedElement.id,e.target.files?.[0])}/><label>IMAGE URL</label><input className="editor-property-input" value={selectedElement.src?.startsWith('data:')?'':selectedElement.src||''} placeholder="https://…" onChange={e=>update(selectedElement.id,{src:e.target.value})}/><label>IMAGE FIT</label><select value={selectedElement.fit||'cover'} onChange={e=>update(selectedElement.id,{fit:e.target.value})}><option value="cover">Fill</option><option value="contain">Contain</option></select></>}<label>POSITION · X / Y</label><div className="editor-position-row"><input type="number" min="0" max="100" value={Math.round(selectedElement.x||0)} onChange={e=>update(selectedElement.id,{x:Number(e.target.value)})}/><input type="number" min="0" max="100" value={Math.round(selectedElement.y||0)} onChange={e=>update(selectedElement.id,{y:Number(e.target.value)})}/></div><label>SIZE · W / H</label><div className="editor-position-row"><input type="number" min="1" max="100" value={Math.round(selectedElement.width||20)} onChange={e=>update(selectedElement.id,{width:Number(e.target.value)})}/><input type="number" min="1" max="100" value={Math.round(selectedElement.height||10)} onChange={e=>update(selectedElement.id,{height:Number(e.target.value)})}/></div><label>COLOR</label><div className="editor-color-row"><input type="color" value={selectedElement.fill||selectedElement.color||accent} onChange={e=>update(selectedElement.id,selectedElement.type==='shape'||selectedElement.type==='circle'||selectedElement.type==='button'?{fill:e.target.value}:{color:e.target.value})}/><span>{selectedElement.fill||selectedElement.color||accent}</span></div><label>OPACITY · {selectedElement.opacity??100}%</label><input type="range" min="0" max="100" value={selectedElement.opacity??100} onChange={e=>update(selectedElement.id,{opacity:Number(e.target.value)})}/><label>RESPONSIVE VISIBILITY</label><div className="arc-responsive-visibility">{['desktop','tablet','mobile'].map(device=><button key={device} className={(selectedElement.visibleOn?.[device]??true)?'active':''} onClick={()=>setResponsiveVisibility(device,!(selectedElement.visibleOn?.[device]??true))}>{device}</button>)}</div>{selectedElement.type==='button'&&<><label>PROTOTYPE NAVIGATION</label><select value={selectedElement.targetPageId||''} onChange={e=>update(selectedElement.id,{targetPageId:e.target.value||null})}><option value="">No page navigation</option>{pages.filter(p=>p.id!==activePageId).map(p=><option key={p.id} value={p.id}>{p.name}</option>)}</select></>}<button className="editor-delete-layer" onClick={()=>{commitElements(elements.filter(el=>String(el.id)!==selected));setSelected('')}}>Delete layer</button></>:<p className="editor-layer-note">Select any layer to edit its content, size, position, color or opacity.</p>}
        <div className="arc-v2-divider"/><label>ARTBOARD BACKGROUND</label><div className="editor-color-row"><input type="color" value={background} onChange={e=>setBackground(e.target.value)}/><span>{background}</span></div><label>BRAND ACCENT</label><div className="editor-color-row"><input type="color" value={accent} onChange={e=>setAccent(e.target.value)}/><span>{accent}</span></div><button className="arc-audit-button" onClick={runDesignAudit}>Run design quality check</button>{designAudit&&<div className="arc-audit-results"><b>{designAudit.length?designAudit.length+' suggestions':'No basic layout issues found'}</b>{designAudit.slice(0,8).map((issue,i)=><small key={i}>• {issue}</small>)}</div>}<div className="editor-inspector-note"><Sparkles size={15}/> ArcDesign layers stay editable. Add, select, move and refine each object.</div>
      </aside>
    </div>
  </div>;
}

function ArcAIStudio({onBack,onGenerate}) {
  const [prompt,setPrompt]=useState('');
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState('');
  const [target,setTarget]=useState('desktop');
  const [referenceImage,setReferenceImage]=useState(null);
  const [referencePreview,setReferencePreview]=useState('');
  const [messages,setMessages]=useState([{role:'assistant',text:'Describe the website, app or dashboard you want to create. I’ll turn your prompt into an editable first design.'}]);
  const examples=['A premium skincare ecommerce homepage with soft beige colors','A dark SaaS analytics dashboard with charts and KPI cards','A travel booking mobile app with destination cards'];
  const send=async()=>{
    const value=prompt.trim();
    if(!value||busy)return;
    setBusy(true);setError('');
    setMessages(m=>[...m,{role:'user',text:value},{role:'assistant',text:'Designing your first canvas…'}]);
    setPrompt('');
    try{
      if(!isSupabaseConfigured)throw new Error('Supabase is not configured. Add your VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in Vercel.');
      const {data:{session}}=await supabase.auth.getSession();
      if(!session)throw new Error('Please log in again before generating a design.');
      const {data,error:fnError}=await supabase.functions.invoke('generate-design',{body:{prompt:value,viewport:target,referenceImage}});
      if(fnError)throw fnError;
      if(!data?.design)throw new Error(data?.error||'The AI returned an empty design. Please try a more detailed prompt.');
      const design=data.design;
      const project={id:Date.now(),name:design.name||'AI generated design',type:'AI generated interface',updated:'Generated just now',tone:'project-lime',kind:'AI',viewport:target,title:design.title||'Your idea, made real.',subtitle:design.subtitle||'A design created from your prompt.',background:design.background||'#101b14',accent:design.accent||'#b4ff45',elements:[{id:'ai-heading-'+Date.now(),type:'text',label:'Hero heading',text:design.title||'Your idea, made real.',x:target==='mobile'?7:7,y:target==='mobile'?12:28,width:target==='mobile'?86:46,height:target==='mobile'?13:23,color:design.textColor||'#202820',fontSize:target==='mobile'?30:48,fontWeight:750}, {id:'ai-copy-'+Date.now(),type:'text',label:'Supporting copy',text:design.subtitle||'A design created from your prompt.',x:7,y:target==='mobile'?29:54,width:target==='mobile'?86:38,height:target==='mobile'?9:10,color:design.textColor||'#59665e',fontSize:target==='mobile'?13:15,fontWeight:400}, ...(Array.isArray(design.elements)?design.elements:[])]};
      setMessages(m=>[...m.slice(0,-1),{role:'assistant',text:'Your first design is ready. I’ve created editable canvas layers from your prompt.'}]);
      onGenerate(project);
    }catch(err){
      const message=err?.message||'Design generation failed. Please try again.';
      setError(message);
      setMessages(m=>[...m.slice(0,-1),{role:'assistant',text:'I couldn’t generate the design yet. Check the setup and try again.'}]);
    }finally{setBusy(false);}
  };
  return <div className="arc-ai-studio">
    <header className="arc-ai-top"><button onClick={onBack}><ArrowLeft size={16}/> Workspace</button><div><span className="arc-ai-live-dot"/> New AI design <small>{busy?'Generating':'Ready'}</small></div><span className="arc-ai-save" style={{opacity:.65}}>Gemini powered</span></header>
    <div className="arc-ai-body">
      <aside className="arc-ai-chat"><div className="arc-ai-chat-head"><span className="arc-ai-mark"><Sparkles size={17}/></span><div><b>ArcDesign AI</b><small>Prompt to editable design</small></div><button onClick={()=>{setMessages([{role:'assistant',text:'Start with a description. What should we create?'}]);setError('')}}><Plus size={16}/></button></div>
        <div className="arc-ai-thread">{messages.map((m,i)=><div className={'arc-ai-message '+m.role} key={i}><span>{m.role==='assistant'?'ARC AI':'YOU'}</span><p>{m.text}</p></div>)}</div>
        <div className="arc-ai-composer"><textarea value={prompt} maxLength={1800} onChange={e=>setPrompt(e.target.value)} onKeyDown={e=>e.key==='Enter'&&!e.shiftKey&&(e.preventDefault(),send())} placeholder="Describe your website, app or dashboard…"/><div><small>{prompt.length}/1800 · Shift + Enter for a new line</small><label className="arc-reference-upload">{referencePreview?'Replace reference':'Add screenshot / reference'}<input type="file" accept="image/png,image/jpeg,image/webp" onChange={e=>{const file=e.target.files?.[0];if(!file)return;if(file.size>5*1024*1024){setError('Reference image must be under 5 MB.');return;}const reader=new FileReader();reader.onload=()=>{const raw=String(reader.result||'');const [meta,data]=raw.split(',');setReferenceImage({mimeType:meta.match(/data:(.*?);base64/)?.[1]||file.type,data});setReferencePreview(raw);};reader.readAsDataURL(file);}}/></label><button disabled={!prompt.trim()||busy} onClick={send}>{busy?<span className="spinner"/>:<ArrowUpRight size={16}/>}</button></div>{referencePreview&&<div className="arc-reference-preview"><img src={referencePreview} alt="Design reference"/><button onClick={()=>{setReferenceImage(null);setReferencePreview('')}}>Remove reference</button></div>}{error&&<p className="arc-ai-error">{error}</p>}</div>
      </aside>
      <main className="arc-ai-preview-area"><div className="arc-ai-preview-toolbar"><div><span>START WITH A PROMPT</span><b>Your next idea starts here</b></div><div className="arc-ai-target"><button className={target==="desktop"?"active":""} onClick={()=>setTarget("desktop")}><Monitor size={14}/> Web</button><button className={target==="mobile"?"active":""} onClick={()=>setTarget("mobile")}><Smartphone size={14}/> Mobile</button></div></div>
        <div className="arc-ai-canvas"><div className="arc-ai-empty-state"><span><WandSparkles size={27}/></span><h2>What should we create?</h2><p>Describe the product, layout, colors and style. Gemini will generate a structured design that opens in your editable canvas.</p><div className="arc-ai-example-list">{examples.map(x=><button key={x} onClick={()=>setPrompt(x)}>{x}<ArrowUpRight size={13}/></button>)}</div>{busy&&<div className="arc-ai-generating"><span className="spinner"/> Building your design with Gemini…</div>}</div></div>
        <div className="arc-ai-preview-foot"><span><span className="arc-ai-live-dot"/> Gemini design generation</span><span>Editable canvas output</span></div>
      </main>
    </div>
  </div>;
}

function WorkspaceDashboard({user,onLogout}) {
  const [active,setActive]=useState('Overview');
  const [query,setQuery]=useState('');
  const [editorProject,setEditorProject]=useState(null);
  const [notice,setNotice]=useState('');
  const [projects,setProjects]=useState(()=>{try{const saved=JSON.parse(localStorage.getItem('arcdesign-projects')||'null');if(saved)return saved;}catch{}return [{id:1,name:'Sneaker Store',type:'Website experience',updated:'Edited just now',tone:'project-lime',kind:'WEB'},{id:2,name:'Fintech Intelligence',type:'Data dashboard',updated:'Edited yesterday',tone:'project-violet',kind:'APP'},{id:3,name:'Climate Atlas',type:'Product interface',updated:'Edited 3 days ago',tone:'project-blue',kind:'WEB'}];});
  const [cloudState,setCloudState]=useState('Checking cloud…');
  const [cloudReady,setCloudReady]=useState(!isSupabaseConfigured||!user?.id);
  const [brandKit,setBrandKit]=useState(()=>{try{return JSON.parse(localStorage.getItem('arcdesign-brand-kit')||'["#b4ff45","#101b14","#35d6a0","#8b70ff","#f2f7f1"]')}catch{return ['#b4ff45','#101b14','#35d6a0','#8b70ff','#f2f7f1']}});
  useEffect(()=>{try{localStorage.setItem('arcdesign-brand-kit',JSON.stringify(brandKit))}catch{}},[brandKit]);
  useEffect(()=>{let alive=true;const sync=async()=>{if(!cloudReady)return;try{localStorage.setItem('arcdesign-projects',JSON.stringify(projects));if(!isSupabaseConfigured||!user?.id){if(alive)setCloudState('Saved on this device');return;}const rows=projects.map(p=>({id:String(p.id),user_id:user.id,name:p.name,project_data:p,updated_at:new Date().toISOString()}));if(rows.length){const {error}=await supabase.from('arcdesign_projects').upsert(rows,{onConflict:'id'});if(error)throw error;}if(alive)setCloudState('Cloud synced');}catch(err){if(alive)setCloudState('Local save · cloud unavailable');}};sync();return()=>{alive=false};},[projects,user?.id,cloudReady]); 
  useEffect(()=>{let alive=true;if(!isSupabaseConfigured||!user?.id){setCloudReady(true);return;}setCloudReady(false);const load=async()=>{const {data,error}=await supabase.from('arcdesign_projects').select('project_data').eq('user_id',user.id).order('updated_at',{ascending:false});if(!alive)return;if(!error&&Array.isArray(data)&&data.length){const cloud=data.map(row=>row.project_data).filter(Boolean);setProjects(current=>{const map=new Map(current.map(p=>[String(p.id),p]));cloud.forEach(p=>map.set(String(p.id),p));return [...map.values()];});setCloudState('Cloud projects loaded');}else if(error)setCloudState('Local save · cloud unavailable');setCloudReady(true);};load();return()=>{alive=false};},[user?.id]);
  const displayName=user?.user_metadata?.full_name||user?.user_metadata?.name||user?.email?.split('@')[0]||'Creator';
  const initials=displayName.split(/[ ._-]/).filter(Boolean).slice(0,2).map(x=>x[0].toUpperCase()).join('');
  const visible=projects.filter(p=>p.name.toLowerCase().includes(query.toLowerCase()));
  const createProject=()=>{const p={id:Date.now(),name:'Untitled canvas',type:'New design',updated:'Created just now',tone:'project-lime',kind:'DRAFT'};setProjects(prev=>[p,...prev]);setEditorProject(p);};
  const duplicateProject=p=>{const copy={...p,id:Date.now(),name:(p.name||'Untitled')+' copy',updated:'Duplicated just now',pages:Array.isArray(p.pages)?p.pages.map(page=>({...page,id:'page-'+Date.now()+'-'+Math.random().toString(36).slice(2,6),elements:(page.elements||[]).map(el=>({...el,id:'layer-'+Date.now()+'-'+Math.random().toString(36).slice(2,7)}))})):undefined,elements:(p.elements||[]).map(el=>({...el,id:'layer-'+Date.now()+'-'+Math.random().toString(36).slice(2,7)}))};setProjects(prev=>[copy,...prev]);setNotice('Project duplicated.');};
  const deleteProject=p=>{if(!window.confirm('Delete “'+p.name+'”? This cannot be undone.'))return;setProjects(prev=>prev.filter(item=>String(item.id)!==String(p.id)));setNotice('Project deleted.');};

  const saveProject=updated=>{setProjects(prev=>prev.some(p=>String(p.id)===String(updated.id))?prev.map(p=>String(p.id)===String(updated.id)?updated:p):[updated,...prev]);setEditorProject(updated);};
  const handleLogout=async()=>{if(isSupabaseConfigured)await supabase.auth.signOut();onLogout();};
  if(editorProject)return <DesignEditor project={editorProject} onBack={()=>setEditorProject(null)} onSave={saveProject}/>;
  if(active==='AI Studio')return <ArcAIStudio onBack={()=>setActive('Overview')} onGenerate={p=>{setProjects(prev=>[p,...prev]);setEditorProject(p);}}/>;
  const nav=[['Overview',LayoutTemplate],['My canvases',Folder],['Templates',PanelsTopLeft],['Inspiration',Sparkles],['Brand kits',Layers3],['Shared space',Users]];
  const templateLibrary=[
    {name:'Studio Portfolio',category:'Portfolio',description:'A bold personal portfolio for creators.',tone:'project-lime',title:'Designing\nwhat comes next.',subtitle:'Selected work, experiments and ideas by Alex Morgan.',background:'#101b14',accent:'#b4ff45'},
    {name:'Fintech Dashboard',category:'Dashboard',description:'A clean analytics dashboard concept.',tone:'project-violet',title:'Your money.\nIn focus.',subtitle:'A clearer view of your financial world.',background:'#101329',accent:'#8b83ff'},
    {name:'Sneaker Launch',category:'E-commerce',description:'A high-impact product launch page.',tone:'project-amber',title:'Move beyond\nthe ordinary.',subtitle:'Meet the next generation of everyday performance.',background:'#1b120f',accent:'#ff9d57'},
    {name:'SaaS Landing Page',category:'Web design',description:'A conversion-focused product landing page.',tone:'project-blue',title:'Work smarter.\nBuild faster.',subtitle:'One thoughtful workspace for your whole team.',background:'#0e1824',accent:'#58c7ff'},
    {name:'Mobile App Concept',category:'Mobile',description:'A modern mobile product introduction.',tone:'project-violet',title:'A little more\npossibility.',subtitle:'A simple companion for your everyday goals.',background:'#171126',accent:'#b58cff'},
    {name:'Creative Agency',category:'Brand',description:'An expressive agency identity and homepage.',tone:'project-lime',title:'Ideas made\nvisible.',subtitle:'Independent creative studio for ambitious brands.',background:'#111a13',accent:'#c2f36a'},
    {name:'Restaurant Experience',category:'Food & drink',description:'An editorial restaurant homepage with a warm palette.',tone:'project-amber',title:'A table worth\\nremembering.',subtitle:'Seasonal plates, thoughtful ingredients and good company.',background:'#211610',accent:'#f4a96b'},
    {name:'Travel Journal',category:'Travel',description:'A destination-led travel and editorial layout.',tone:'project-blue',title:'Find your\\nelsewhere.',subtitle:'Field notes and slow journeys from places near and far.',background:'#10202a',accent:'#75d6d0'},
    {name:'Fitness Studio',category:'Wellness',description:'A bold, energetic fitness studio landing page.',tone:'project-lime',title:'Stronger starts\\nhere.',subtitle:'Training built around your goals, your pace and your life.',background:'#171b13',accent:'#c6f45b'},
    {name:'Photography Folio',category:'Photography',description:'A minimal portfolio for image-first storytelling.',tone:'project-violet',title:'Stories in\\nevery frame.',subtitle:'Selected photographs, visual essays and commissioned work.',background:'#171621',accent:'#c1a8ff'},
    {name:'Architecture Studio',category:'Architecture',description:'A restrained architecture and interiors portfolio.',tone:'project-blue',title:'Space for\\nbetter living.',subtitle:'Architecture, objects and places shaped with intention.',background:'#171b1b',accent:'#c6d4c9'},
    {name:'Learning Platform',category:'Education',description:'A welcoming online learning product homepage.',tone:'project-violet',title:'Learn at your\\nown rhythm.',subtitle:'Practical lessons and curious minds moving forward together.',background:'#17162a',accent:'#a99bff'}
  ];
  const useTemplate=(item,index)=>{
    const id=Date.now()+index;
    const isLight=['E-commerce','Food & drink','Architecture','Photography'].includes(item.category);
    const ink=isLight?'#273229':'#f3f6f1';
    const muted=isLight?'#687568':'#aab9ad';
    const image=item.category==='E-commerce'?'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=1200&q=85':item.category==='Food & drink'?'https://images.unsplash.com/photo-1546549032-9571cd6b27df?auto=format&fit=crop&w=1200&q=85':item.category==='Travel'?'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1200&q=85':item.category==='Architecture'?'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1200&q=85':'https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?auto=format&fit=crop&w=1200&q=85';
    const p={id,name:item.name,type:item.category+' template',updated:'Created from template',tone:item.tone,kind:'TEMPLATE',background:item.background,accent:item.accent,elements:[
      {id:id+'-brand',type:'text',label:'Brand',text:item.name.toUpperCase(),x:6,y:7,width:32,height:5,color:ink,fontSize:14,fontWeight:800},
      {id:id+'-nav',type:'text',label:'Navigation',text:'Discover     About     Journal     Contact',x:48,y:8,width:46,height:4,color:muted,fontSize:11,fontWeight:600},
      {id:id+'-eyebrow',type:'text',label:'Eyebrow',text:item.category.toUpperCase()+' / FEATURED',x:7,y:27,width:38,height:4,color:item.accent,fontSize:10,fontWeight:800},
      {id:id+'-title',type:'text',label:'Hero heading',text:item.title.replace(/\\n/g,'\n'),x:7,y:34,width:48,height:24,color:ink,fontSize:43,fontWeight:750},
      {id:id+'-subtitle',type:'text',label:'Description',text:item.subtitle,x:7,y:61,width:40,height:10,color:muted,fontSize:14,fontWeight:400},
      {id:id+'-button',type:'button',label:'Primary action',text:'Explore now',x:7,y:78,width:19,height:7,color:ink,fill:item.accent,fontSize:12,fontWeight:700},
      {id:id+'-image',type:'image',label:'Hero image',src:image,x:59,y:19,width:34,height:66,color:item.accent,opacity:100,fit:'cover'},
      {id:id+'-note',type:'text',label:'Image caption',text:'CURATED DETAILS / 01',x:63,y:88,width:29,height:4,color:ink,fontSize:9,fontWeight:700}
    ]};
    if(item.category==='Mobile'){
      p.viewport='mobile';
      p.elements=p.elements.map(el=>{
        const mobile={brand:{x:6,y:4,width:88,height:5,fontSize:13},nav:{x:6,y:11,width:88,height:4,fontSize:9},eyebrow:{x:7,y:19,width:86,height:4,fontSize:9},title:{x:7,y:26,width:86,height:15,fontSize:31},subtitle:{x:7,y:44,width:86,height:9,fontSize:13},button:{x:7,y:56,width:86,height:6,fontSize:11},image:{x:7,y:66,width:86,height:23},note:{x:10,y:91,width:80,height:4,fontSize:8}};
        const key=el.id.split('-').pop();
        const patch=mobile[key]||{};
        return {...el,...patch};
      });
    }else p.viewport='desktop';
    setProjects(prev=>[p,...prev]);setEditorProject(p);
  };
  return <div className="arc-command">
    <aside className="arc-command-rail"><div className="arc-command-logo"><Logo/></div><div className="arc-command-nav">{nav.map(([label,Icon])=><button key={label} className={active===label?'active':''} onClick={()=>setActive(label)} title={label}><Icon size={19}/><span>{label}</span></button>)}</div><div className="arc-command-bottom"><button onClick={()=>setNotice('Workspace settings are coming soon.')}><SlidersHorizontal size={18}/><span>Settings</span></button><button onClick={handleLogout}><span className="arc-command-avatar">{initials}</span><span>Account</span></button></div></aside>
    <main className="arc-command-main"><header className="arc-command-header"><div className="arc-command-crumb">ARC / <b>{active.toUpperCase()}</b><small className="arc-cloud-status">{cloudState}</small></div><div className="arc-command-head-actions"><label><Search size={15}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Find a canvas"/></label><button onClick={()=>setNotice('No new notifications.')}><Bell size={17}/></button><span className="arc-command-avatar">{initials}</span></div></header>
      <div className="arc-command-content">
        {active==='Overview'&&<><section className="arc-command-intro"><div><div className="eyebrow"><span className="arc-ai-live-dot"/> YOUR STUDIO / 01</div><h1>Make room for<br/><em>what’s next.</em></h1><p>A calm space to explore ideas, shape visuals and bring your best work to life.</p><div className="arc-command-cta"><button onClick={createProject}><Plus size={17}/> Create a canvas</button><button onClick={()=>setActive('AI Studio')}><Sparkles size={16}/> Open AI Studio <ArrowUpRight size={15}/></button></div></div><div className="arc-command-feature"><div className="arc-command-feature-orbit"/><span>FEATURED WORKSPACE / 2026</span><b>Ideas become<br/>interfaces.</b><small>YOUR NEXT GREAT THING STARTS HERE.</small><div className="arc-command-feature-number">A<span>/</span>01</div></div></section>
        <section className="arc-command-tools"><button onClick={createProject}><span className="tool-symbol lime"><PenTool size={19}/></span><span><b>Blank canvas</b><small>Start with a clean slate</small></span><ArrowUpRight size={17}/></button><button onClick={()=>setActive('AI Studio')}><span className="tool-symbol mint"><Sparkles size={19}/></span><span><b>Think with AI</b><small>Explore a visual direction</small></span><ArrowUpRight size={17}/></button><button onClick={()=>setActive('Inspiration')}><span className="tool-symbol violet"><Layers3 size={19}/></span><span><b>Find inspiration</b><small>Collect ideas and references</small></span><ArrowUpRight size={17}/></button></section></>}
        {notice&&<div className="arc-command-notice">{notice}<button onClick={()=>setNotice('')}><X size={14}/></button></div>}
        {active==='Overview'&&<section className="arc-command-projects"><div className="arc-command-section-head"><div><span>YOUR CREATIVE LIBRARY</span><h2>Recently in your orbit</h2></div><button onClick={()=>setActive('My canvases')}>Explore all <ArrowUpRight size={15}/></button></div><div className="arc-command-project-grid">{visible.slice(0,6).map((p,i)=><article className="arc-command-project" key={p.id}><button className={'arc-command-thumb '+(p.tone||'project-lime')} onClick={()=>setEditorProject(p)}><span>{String(i+1).padStart(2,'0')} / CANVAS</span><div className="arc-command-thumb-art"><i/><i/><i/></div><b>{p.name}</b><small>{p.type}</small><ArrowUpRight size={17}/></button><div className="arc-command-project-meta"><span>{p.updated}</span><button onClick={()=>setEditorProject(p)}>Open canvas</button><button onClick={()=>duplicateProject(p)} title="Duplicate project">Duplicate</button><button onClick={()=>deleteProject(p)} title="Delete project">Delete</button></div></article>)}</div></section>}
        {active==='My canvases'&&<section className="arc-command-view"><div className="arc-command-view-head"><div><span>YOUR WORK / LIBRARY</span><h1>All canvases</h1><p>Every idea and project, together in one place.</p></div><button onClick={createProject}><Plus size={16}/> New canvas</button></div><div className="arc-command-project-grid">{visible.map((p,i)=><article className="arc-command-project" key={p.id}><button className={'arc-command-thumb '+(p.tone||'project-lime')} onClick={()=>setEditorProject(p)}><span>{String(i+1).padStart(2,'0')} / {p.kind||'CANVAS'}</span><div className="arc-command-thumb-art"><i/><i/><i/></div><b>{p.name}</b><small>{p.type}</small><ArrowUpRight size={17}/></button><div className="arc-command-project-meta"><span>{p.updated}</span><button onClick={()=>setEditorProject(p)}>Open canvas</button><button onClick={()=>duplicateProject(p)} title="Duplicate project">Duplicate</button><button onClick={()=>deleteProject(p)} title="Delete project">Delete</button></div></article>)}</div>{!visible.length&&<div className="arc-command-empty">No canvases found. Create your first canvas.</div>}</section>}
        {active==='Templates'&&<section className="arc-command-view"><div className="arc-command-view-head"><div><span>THE ARCDESIGN STARTER COLLECTION</span><h1>Start with a template.</h1><p>Choose a direction, then make every detail your own.</p></div><button onClick={createProject}><Plus size={16}/> Blank canvas</button></div><div className="arc-template-grid">{templateLibrary.map((item,i)=><article className="arc-template-card" key={item.name}><button className={'arc-template-preview '+item.tone} onClick={()=>useTemplate(item,i)} style={{'--template-bg':item.background,'--template-accent':item.accent}}><span className="arc-template-label">{item.category.toUpperCase()}</span><div className="arc-template-preview-art"><i/><i/><i/></div><strong>{item.title.split('\\n').map((line,j)=><React.Fragment key={j}>{j>0&&<br/>}{line}</React.Fragment>)}</strong><small>{item.subtitle}</small><span className="arc-template-cta">Use template <ArrowUpRight size={14}/></span></button><div className="arc-template-meta"><b>{item.name}</b><span>{item.description}</span></div></article>)}</div></section>}
        {active==='Inspiration'&&<section className="arc-command-view"><div className="arc-command-view-head"><div><span>THE IDEA ARCHIVE</span><h1>Find your next direction.</h1><p>Explore starting points for your next creative project.</p></div></div><div className="arc-inspiration-grid">{[{title:'Digital products',desc:'Dashboards, SaaS and web apps',tone:'project-violet',tag:'01 / PRODUCT'},{title:'Brand worlds',desc:'Identity, typography and visual systems',tone:'project-lime',tag:'02 / BRAND'},{title:'Mobile experiences',desc:'Interfaces made for small screens',tone:'project-blue',tag:'03 / MOBILE'},{title:'Experimental forms',desc:'Layouts, shapes and bold compositions',tone:'project-amber',tag:'04 / PLAYGROUND'}].map((item,i)=><button className="arc-inspiration-card" key={item.title} onClick={()=>{const p={id:Date.now()+i,name:item.title,type:item.desc,updated:'Created from inspiration',tone:item.tone,kind:'IDEA'};setProjects(prev=>[p,...prev]);setEditorProject(p)}}><span>{item.tag}</span><div className="arc-inspiration-art"><i/><i/><i/></div><b>{item.title}</b><small>{item.desc}</small><span className="arc-inspiration-action">Start with this <ArrowUpRight size={15}/></span></button>)}</div></section>}
        {active==='Brand kits'&&<section className="arc-command-view"><div className="arc-command-view-head"><div><span>YOUR VISUAL SYSTEMS</span><h1>Brand kits</h1><p>Save reusable colors and apply them to your designs.</p></div><button onClick={()=>{const value=window.prompt('Enter a hex color (example: #b4ff45)','#b4ff45');if(value&&/^#[0-9a-fA-F]{6}$/.test(value)){setBrandKit(items=>items.includes(value.toLowerCase())?items:[...items,value.toLowerCase()]);setNotice('Color added to your brand kit.');}else if(value)setNotice('Enter a valid six-digit hex color.');}}><Plus size={16}/> Add color</button></div><div className="arc-brandkit-card"><div><span>PERSONAL BRAND KIT</span><h2>ArcDesign Studio</h2><p>Reusable colors for your workspace.</p></div><div className="arc-brand-swatches">{brandKit.map(color=><button key={color} title={'Copy '+color} style={{background:color}} onClick={()=>{navigator.clipboard?.writeText(color);setNotice(color+' copied.')}} onContextMenu={e=>{e.preventDefault();setBrandKit(items=>items.filter(item=>item!==color));}}/>)}</div><small>{brandKit.length} colors · Tap to copy · Long-press/right-click to remove</small></div></section>}
        {active==='Shared space'&&<section className="arc-command-view"><div className="arc-command-view-head"><div><span>COLLABORATION</span><h1>Shared space</h1><p>A place for your team projects and shared creative work.</p></div><button onClick={()=>setNotice('Team invitations will be enabled when team accounts are added.')}><Users size={16}/> Invite people</button></div><div className="arc-shared-empty"><div><Users size={28}/></div><h2>Your shared space is ready.</h2><p>Invite teammates to collaborate on canvases. Team access is not connected yet.</p><button onClick={()=>setNotice('Team invitations are planned for a future release.')}>Learn about collaboration <ArrowRight size={15}/></button></div></section>}
        <footer className="arc-command-footer"><span>ARCDESIGN AI</span><span>MAKE SOMETHING THAT MATTERS ↗</span></footer>
      </div>
    </main>
  </div>;
}

function App() {
  const heroRef=useRef(null); const [cursor,setCursor]=useState({x:0,y:0}); const [yearly,setYearly]=useState(false); const [authOpen,setAuthOpen]=useState(false); const [authMode,setAuthMode]=useState('signup'); const [authUser,setAuthUser]=useState(null);
  const [pageTransition,setPageTransition]=useState(false); const [quickTransition,setQuickTransition]=useState(false); const transitionCount=useRef(0);
  useEffect(()=>{
    if(!isSupabaseConfigured)return;
    supabase.auth.getSession().then(({data})=>setAuthUser(data.session?.user??null));
    const {data:{subscription}}=supabase.auth.onAuthStateChange((_event,session)=>setAuthUser(session?.user??null));
    return ()=>subscription.unsubscribe();
  },[]);
  const {scrollYProgress}=useScroll(); const glowY=useTransform(scrollYProgress,[0,1],[0,180]);
  useEffect(()=>{const move=e=>setCursor({x:(e.clientX/window.innerWidth-.5)*12,y:(e.clientY/window.innerHeight-.5)*12});window.addEventListener('mousemove',move);return()=>window.removeEventListener('mousemove',move)},[]);
  useEffect(()=>{
    let revealTimer, exitTimer;
    // Play the branded intro automatically whenever the website is opened.
    setQuickTransition(false);
    setPageTransition(true);
    const introTimer=window.setTimeout(()=>setPageTransition(false),1550);
    const navigate=e=>{
      const link=e.target.closest('a[href^="#"]');
      if(!link) return;
      const hash=link.getAttribute('href');
      if(!hash || hash==='#') return;
      const target=document.getElementById(decodeURIComponent(hash.slice(1)));
      if(!target) return;
      e.preventDefault();
      const quick=transitionCount.current>0;
      transitionCount.current+=1;
      setQuickTransition(quick);
      setPageTransition(true);
      window.clearTimeout(revealTimer); window.clearTimeout(exitTimer);
      revealTimer=window.setTimeout(()=>{
        target.scrollIntoView({behavior:'smooth',block:'start'});
        if(window.history?.replaceState) window.history.replaceState(null,'',hash);
      },quick?260:520);
      exitTimer=window.setTimeout(()=>setPageTransition(false),quick?690:1050);
    };
    document.addEventListener('click',navigate);
    return ()=>{document.removeEventListener('click',navigate);window.clearTimeout(revealTimer);window.clearTimeout(exitTimer);window.clearTimeout(introTimer)};
  },[]);
  const handleLogout=async()=>{if(isSupabaseConfigured)await supabase.auth.signOut();setAuthUser(null);setAuthOpen(false);};
  if(authUser)return <WorkspaceDashboard user={authUser} onLogout={handleLogout}/>;
  return <div className="app-shell" id="home"><div className="noise"/><div className="ambient ambient-one"/><div className="ambient ambient-two"/>
    <AnimatePresence>
      {pageTransition&&<motion.div className={`page-transition ${quickTransition?'is-quick':''}`} initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0,transition:{duration:.28}}}>
        <motion.div className="transition-orb" initial={{scale:.15,opacity:0}} animate={{scale:1,opacity:1}} transition={{duration:quickTransition?.48:.72,ease:[.16,1,.3,1]}}/>
        <motion.div className="transition-core" initial={{scale:.55,rotate:-35}} animate={{scale:1,rotate:0}} transition={{duration:quickTransition?.42:.65,ease:[.16,1,.3,1]}}>
          <span className="brand-mark transition-mark"><span/></span>
        </motion.div>
        <motion.div className="transition-wordmark" initial={{opacity:0,y:12,filter:'blur(8px)'}} animate={{opacity:1,y:0,filter:'blur(0px)'}} transition={{delay:quickTransition?.08:.18,duration:.35}}>
          ArcDesign <b>AI</b><small>MAKE SPACE FOR IDEAS</small>
        </motion.div>
        <motion.div className="transition-sweep" initial={{scaleX:0}} animate={{scaleX:1}} transition={{delay:quickTransition?.1:.2,duration:quickTransition?.28:.42,ease:'easeInOut'}}/>
      </motion.div>}
    </AnimatePresence>
    <Header onAuth={(mode)=>{setAuthMode(mode);setAuthOpen(true)}}/>
    <main>
      <section className="hero section-wrap" id="product" ref={heroRef}><div className="hero-copy"><motion.div className="eyebrow hero-pill" initial={{opacity:0,y:12}} animate={{opacity:1,y:0}} transition={{delay:.15}}><span className="pill-spark"><Sparkles size={13}/></span> THE AI-NATIVE DESIGN PLATFORM</motion.div><motion.h1 initial={{opacity:0,y:25}} animate={{opacity:1,y:0}} transition={{delay:.25,duration:.7}}>Design without<br/>limits<span className="lime-period">.</span></motion.h1><motion.p className="hero-desc" initial={{opacity:0,y:20}} animate={{opacity:1,y:0}} transition={{delay:.4}}>A next-generation design platform that brings professional design tools, real-time collaboration and powerful AI together — at a price you can actually afford.</motion.p><motion.div className="hero-ctas" initial={{opacity:0,y:15}} animate={{opacity:1,y:0}} transition={{delay:.55}}><Button>Start for free <ArrowRight size={16}/></Button><Button kind="secondary" href="#showcase"><Play size={14}/> Watch the vision</Button></motion.div><motion.div className="hero-checks" initial={{opacity:0}} animate={{opacity:1}} transition={{delay:.7}}><span><Check/> Student first month free</span><span><Check/> No credit card required</span><span><Check/> Full design tools</span></motion.div></div>
        <motion.div className="hero-visual" style={{x:cursor.x*.35,y:cursor.y*.35}}><div className="hero-orbit orbit-a"/><div className="hero-orbit orbit-b"/><div className="hero-glow-ball"/><div className="ai-float-tag"><Sparkles size={15}/> AI GENERATE</div><EditorPreview/><div className="hero-prompt-float"><Sparkles size={15}/><span>Create a modern sneaker landing page...</span><button><ArrowRight size={15}/></button></div></motion.div>
        <div className="hero-stats"><div><Users/><b>Built for creators</b><small>Students to teams</small></div><div><Zap/><b>AI at your side</b><small>From idea to design</small></div><div><Layers3/><b>One creative space</b><small>Design to delivery</small></div><div><Code2/><b>Ready for dev</b><small>Clean handoff</small></div></div>
      </section>
      <section className="feature-section section-wrap" id="features"><div className="section-heading"><div className="eyebrow"><span className="tiny-star">✳</span> POWERFUL BY DESIGN</div><h2>More than a design tool<span>.</span></h2><p>Everything you need to go from first thought to final handoff.</p></div><div className="feature-grid">{features.map((f,i)=><motion.article className={`feature-card ${i===0?'feature-highlight':''}`} key={f.title} initial={{opacity:0,y:25}} whileInView={{opacity:1,y:0}} viewport={{once:true,amount:.2}} transition={{delay:i*.07}}><div className={`feature-icon ${f.tone}`}><f.icon size={21}/></div><h3>{f.title}</h3><p>{f.desc}</p><ArrowUpRight className="feature-arrow" size={17}/></motion.article>)}</div></section>
      <section className="ai-section section-wrap" id="showcase"><PromptDemo/></section>
      <section className="collab-section section-wrap"><div className="collab-copy"><div className="eyebrow"><Users size={14}/> BUILT FOR THE WAY YOU WORK</div><h2>One canvas.<br/><span>Every perspective.</span></h2><p>Bring your team into the same creative space. Share work, explore ideas and move from feedback to final design without losing the flow.</p><div className="collab-points"><span><Check/> Live multiplayer editing</span><span><Check/> Comments and feedback pins</span><span><Check/> Shared components and libraries</span></div><a href="#pricing" className="text-link">Explore team features <ArrowRight size={15}/></a></div><div className="collab-visual"><div className="collab-glow"/><div className="collab-canvas"><div className="collab-top"><b>Website exploration / v.04</b><div className="avatar-stack"><i>R</i><i>E</i><i>A</i><i>+2</i></div></div><div className="collab-art"><small>FIELD NOTES / 001</small><h3>Make room<br/>for <em>ideas.</em></h3><div className="collab-shape shape-one"/><div className="collab-shape shape-two"/><div className="cursor-tag tag-r"><MousePointer2 size={13}/> Rohit</div><div className="cursor-tag tag-e"><MousePointer2 size={13}/> Elena</div><div className="comment-pin">Looks great! ✨</div></div></div><div className="collab-float"><span className="online-dot"/> 4 people editing <b>now</b></div></div></section>
      <section className="dashboard-section section-wrap" id="dashboard"><div className="section-heading"><div className="eyebrow"><LayoutTemplate size={14}/> YOUR CREATIVE HOME</div><h2>A workspace that <span>gets out of the way.</span></h2><p>Keep projects, inspiration and your team in one calm, organized space.</p></div><DashboardPreview/></section>
      <section className="pricing-section section-wrap" id="pricing"><div className="section-heading"><div className="eyebrow"><CreditCard size={14}/> SIMPLE & AFFORDABLE</div><h2>Big ideas. <span>Fair pricing.</span></h2><p>Professional creative tools shouldn't come with a professional-sized bill.</p><div className="billing-toggle"><button className={!yearly?'active':''} onClick={()=>setYearly(false)}>Monthly</button><button className={yearly?'active':''} onClick={()=>setYearly(true)}>Yearly <small>Save 20%</small></button></div></div><div className="pricing-grid">{plans.map((p,i)=><motion.div className={`price-card ${p.popular?'popular':''}`} key={p.name} initial={{opacity:0,y:25}} whileInView={{opacity:1,y:0}} viewport={{once:true}} transition={{delay:i*.08}}>{p.popular&&<div className="popular-tag">MOST POPULAR</div>}<div className="plan-top"><div className="plan-icon">{p.icon==='graduation'?<LayoutTemplate/>:p.icon==='pen'?<PenTool/>:p.icon==='crown'?<Zap/>:<Users/>}</div><h3>{p.name}</h3>{p.tag&&<span className="free-tag">{p.tag}</span>}</div><p>{p.desc}</p><div className="price"><span>₹</span>{yearly?Math.round(Number(p.price)*.8):p.price}<small>/ month</small></div><div className="price-divider"/ ><ul>{p.items.map(item=><li key={item}><Check size={14}/>{item}</li>)}</ul><a className={`plan-cta ${p.popular?'filled':''}`} href="#get-started">{p.cta} <ArrowRight size={14}/></a><small className="billing-note">{yearly?'Billed annually':'Billed monthly'} · Cancel anytime</small></motion.div>)}</div><p className="pricing-footnote">Student plan: first month free, then ₹199/month. Student eligibility verification applies. Team plan: ₹699 per user/month.</p></section>
      <section className="final-cta section-wrap" id="get-started"><div className="cta-glow"/><div className="eyebrow"><Sparkles size={14}/> YOUR NEXT IDEA STARTS HERE</div><h2>Make something<br/><span>remarkable.</span></h2><p>Bring the idea. We'll bring the canvas.</p><Button>Start designing for free <ArrowRight size={16}/></Button><small>No credit card required to explore.</small></section>
    </main><AnimatePresence>{authOpen&&<AuthScreen mode={authMode} onMode={setAuthMode} onClose={()=>setAuthOpen(false)} onAuthenticated={(user)=>{setAuthUser(user);setAuthOpen(false)}}/>}</AnimatePresence><footer className="site-footer section-wrap"><div><Logo/><p>Design, prototype and create without limits.</p></div><div className="footer-links"><a href="#product">Product</a><a href="#features">Features</a><a href="#pricing">Pricing</a><a href="#showcase">AI Studio</a><a href="mailto:hello@arcdesign.ai">Contact</a></div><div className="footer-social"><a href="#home" aria-label="Twitter"><Twitter/></a><a href="#home" aria-label="Instagram"><Instagram/></a><a href="#home" aria-label="GitHub"><Github/></a></div><div className="footer-bottom"><span>© 2026 ArcDesign AI. All rights reserved.</span><span>Made for the makers. <span className="lime-period">✳</span></span></div></footer>
  </div>;
}

export default App;
