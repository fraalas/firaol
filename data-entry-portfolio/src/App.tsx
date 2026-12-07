import { useMemo, useState } from 'react'
import {
  ArrowRight, ArrowUpRight, BadgeCheck, BriefcaseBusiness, Check, ChevronDown,
  CircleHelp, ClipboardList, Database, Download, FileSpreadsheet, Filter,
  Github, Globe2, GraduationCap, Mail, Menu, Plus, Search, ShieldCheck,
  Sparkles, Table2, Terminal, Trash2, UserRound, X
} from 'lucide-react'

type Customer = { id:number; name:string; email:string; phone:string; country:string; status:string; source:string; date:string }
const initialRows: Customer[] = [
  {id:101,name:'  AMINA Yusuf ',email:'amina.yusuf@example.com',phone:'+251 911 234 567',country:'ethiopia',status:'new',source:'Website',date:'2026-10-03'},
  {id:102,name:'Daniel Bekele',email:'daniel.bekele@example.com',phone:'+251 922 345 678',country:'Ethiopia',status:'Qualified',source:'Referral',date:'2026-10-04'},
  {id:103,name:'Sara Johnson',email:'sara.johnson@example.com',phone:'+1 202 555 0103',country:'United States',status:'Contacted',source:'LinkedIn',date:'2026-10-05'},
  {id:104,name:'Mekdes Tadesse',email:'mekdes.tadesse@example.com',phone:'+251 933 456 789',country:'ETHIOPIA',status:'New',source:'Website',date:'2026-10-06'},
  {id:105,name:'  Amina Yusuf',email:'AMINA.YUSUF@example.com',phone:'+251 911 234 567',country:'Ethiopia ',status:'new',source:'Website',date:'2026-10-03'},
  {id:106,name:'Oliver Smith',email:'oliver.smith@example.com',phone:'+44 7700 900123',country:'United Kingdom',status:'Follow-up',source:'Email',date:'2026-10-07'},
  {id:107,name:'Hana Ali',email:'hana.ali@example.com',phone:'+251 944 567 890',country:'Ethiopia',status:'Qualified',source:'Referral',date:'2026-10-08'},
  {id:108,name:'Noah Williams',email:'noah.williams@example.com',phone:'+1 202 555 0108',country:'United States',status:'Contacted',source:'Website',date:'2026-10-09'},
  {id:109,name:'Liya Girma',email:'liya.girma@example.com',phone:'+251 955 678 901',country:'Ethiopia',status:'New',source:'Social',date:'2026-10-10'},
  {id:110,name:'Samuel Brown',email:'samuel.brown@example.com',phone:'+1 202 555 0110',country:'United States',status:'Closed',source:'Referral',date:'2026-10-11'},
  {id:111,name:'Marta Rossi',email:'marta.rossi@example.com',phone:'+39 312 555 0111',country:'Italy',status:'Follow-up',source:'Email',date:'2026-10-12'},
  {id:112,name:'Yonas Alemu',email:'yonas.alemu@example.com',phone:'+251 966 789 012',country:'ethiopia',status:'Qualified',source:'Social',date:'2026-10-13'},
]
const cleanRows = (rows:Customer[]) => {
  const seen = new Set<string>()
  return rows.map(r=>({...r,name:r.name.trim().replace(/\s+/g,' '),email:r.email.trim().toLowerCase(),phone:r.phone.trim(),country:r.country.trim().toLowerCase().replace(/\b\w/g,c=>c.toUpperCase()),status:r.status.trim().toLowerCase().replace(/\b\w/g,c=>c.toUpperCase())}))
    .filter(r=>{const key=r.email || r.name.toLowerCase()+'|'+r.phone;if(seen.has(key))return false;seen.add(key);return true})
}
const money = (n:number) => '$'+n.toLocaleString('en-US')
const downloadCSV = (rows:Customer[], filename:string) => {
  const cols = ['id','name','email','phone','country','status','source','date']
  const csv = [cols.join(','),...rows.map(r=>cols.map(k=>JSON.stringify(String(r[k as keyof Customer] ?? ''))).join(','))].join('\n')
  const url = URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8;'}))
  const a = document.createElement('a'); a.href=url; a.download=filename; a.click(); URL.revokeObjectURL(url)
}
const statuses = ['New','Contacted','Qualified','Follow-up','Closed']
type Demo = 'excel'|'sheets'|'crm'|'sql'

function App(){
  const [demo,setDemo]=useState<Demo>('excel')
  const [menuOpen,setMenuOpen]=useState(false)
  const [notice,setNotice]=useState('')
  const [raw,setRaw]=useState<Customer[]>(initialRows)
  const [cleaned,setCleaned]=useState<Customer[]|null>(null)
  const [excelQuery,setExcelQuery]=useState('')
  const [sheetRows,setSheetRows]=useState<Customer[]>(()=>cleanRows(initialRows))
  const [sheetQuery,setSheetQuery]=useState('')
  const [crmRows,setCrmRows]=useState<Customer[]>(()=>cleanRows(initialRows))
  const [crmQuery,setCrmQuery]=useState('')
  const [newName,setNewName]=useState(''); const [newEmail,setNewEmail]=useState('')
  const [newCountry,setNewCountry]=useState('Ethiopia')
  const [sqlInput,setSqlInput]=useState("SELECT * FROM customers LIMIT 6;")
  const [sqlResult,setSqlResult]=useState<Customer[]|null>(null)
  const [sqlMessage,setSqlMessage]=useState('Run a sample query or write a SELECT, INSERT or UPDATE statement.')
  const [sqlCount,setSqlCount]=useState(0)

  const cleanedRows=cleaned ?? cleanRows(raw)
  const excelVisible=useMemo(()=>cleanedRows.filter(r=>(r.name+' '+r.email+' '+r.country).toLowerCase().includes(excelQuery.toLowerCase())),[cleanedRows,excelQuery])
  const sheetVisible=useMemo(()=>sheetRows.filter(r=>(r.name+' '+r.email+' '+r.country).toLowerCase().includes(sheetQuery.toLowerCase())),[sheetRows,sheetQuery])
  const crmVisible=useMemo(()=>crmRows.filter(r=>(r.name+' '+r.email+' '+r.country).toLowerCase().includes(crmQuery.toLowerCase())),[crmRows,crmQuery])
  const qualified=crmRows.filter(r=>r.status==='Qualified').length
  const addNotice=(s:string)=>{setNotice(s);window.setTimeout(()=>setNotice(''),3500)}
  const addCustomer=(kind:'sheets'|'crm')=>{
    if(!newName.trim()||!/^\S+@\S+\.\S+$/.test(newEmail)){addNotice('Enter a customer name and a valid email address.');return}
    const item:Customer={id:Math.max(0,...(kind==='crm'?crmRows:sheetRows).map(r=>r.id))+1,name:newName.trim(),email:newEmail.trim().toLowerCase(),phone:'Not provided',country:newCountry,status:'New',source:'Portfolio demo',date:new Date().toISOString().slice(0,10)}
    if(kind==='crm')setCrmRows(p=>[item,...p]);else setSheetRows(p=>[item,...p])
    setNewName('');setNewEmail('');addNotice('Customer record added successfully.')
  }
  const runSQL=()=>{
    const q=sqlInput.trim().replace(/;$/,'')
    const lower=q.toLowerCase()
    if(lower.startsWith('select')){
      let result=[...crmRows]
      const statusMatch=q.match(/where\s+status\s*=\s*['"]([^'"]+)['"]/i)
      const countryMatch=q.match(/where\s+country\s*=\s*['"]([^'"]+)['"]/i)
      if(statusMatch)result=result.filter(r=>r.status.toLowerCase()===statusMatch[1].toLowerCase())
      if(countryMatch)result=result.filter(r=>r.country.toLowerCase()===countryMatch[1].toLowerCase())
      const countMatch=lower.includes('count(')
      if(countMatch){setSqlResult([]);setSqlMessage('Query successful · '+result.length+' matching records');setSqlCount(result.length);return}
      const limit=q.match(/limit\s+(\d+)/i);if(limit)result=result.slice(0,Math.min(100,Number(limit[1])))
      setSqlResult(result);setSqlMessage('Query successful · '+result.length+' row(s) returned');setSqlCount(result.length);return
    }
    const insert=q.match(/insert\s+into\s+customers\s*\(\s*name\s*,\s*email\s*,\s*country\s*,\s*status\s*\)\s*values\s*\(\s*'([^']+)'\s*,\s*'([^']+)'\s*,\s*'([^']+)'\s*,\s*'([^']+)'\s*\)/i)
    if(insert){const row:Customer={id:Math.max(0,...crmRows.map(r=>r.id))+1,name:insert[1],email:insert[2],phone:'Not provided',country:insert[3],status:insert[4],source:'SQL insert',date:new Date().toISOString().slice(0,10)};setCrmRows(p=>[row,...p]);setSqlResult([row]);setSqlMessage('1 row inserted. The customer table has been updated.');setSqlCount(1);return}
    const update=q.match(/update\s+customers\s+set\s+status\s*=\s*'([^']+)'\s+where\s+id\s*=\s*(\d+)/i)
    if(update){const changed=crmRows.some(r=>r.id===Number(update[2]));if(changed)setCrmRows(p=>p.map(r=>r.id===Number(update[2])?{...r,status:update[1]}:r));setSqlResult(null);setSqlMessage(changed?'1 matching record updated.':'No customer found with that ID.');setSqlCount(changed?1:0);return}
    setSqlResult(null);setSqlMessage('This learning console supports SELECT, INSERT and UPDATE examples shown below. Check the syntax and try again.');setSqlCount(0)
  }

  const navTo=(id:string)=>{document.getElementById(id)?.scrollIntoView({behavior:'smooth'});setMenuOpen(false)}
  const chooseDemo=(d:Demo)=>{setDemo(d);navTo('live-demos')}
  const activeRows=cleanedRows
  const demoTabs:[Demo,string,string][]=[['excel','Excel cleaning','EX'],['sheets','Sheets tracker','GS'],['crm','CRM records','CR'],['sql','SQL lab','SQL']]

  return <div className="site-shell">
    <header className="topbar"><a className="brand" href="#home"><span className="brand-mark">FA</span><span>Firaol Asefa<small>DATA & INFORMATION SERVICES</small></span></a>
      <button className="mobile-menu" onClick={()=>setMenuOpen(v=>!v)} aria-label="Toggle navigation">{menuOpen?<X/>:<Menu/>}</button>
      <nav className={menuOpen?'nav-links open':'nav-links'}><a href="#about" onClick={()=>setMenuOpen(false)}>About</a><a href="#skills" onClick={()=>setMenuOpen(false)}>Skills</a><a href="#live-demos" onClick={()=>setMenuOpen(false)}>Live demos</a><a href="#experience" onClick={()=>setMenuOpen(false)}>Experience</a><a href="#contact" onClick={()=>setMenuOpen(false)} className="nav-contact">Contact me <ArrowUpRight size={15}/></a></nav>
    </header>

    <main>
      <section className="hero section-wrap" id="home">
        <div className="hero-copy"><div className="eyebrow"><span className="pulse"/> OPEN TO REMOTE OPPORTUNITIES <span className="eyebrow-line"/></div>
          <h1>Accurate data.<br/><em>Clear information.</em><br/>Better decisions.</h1>
          <p className="hero-lead">I’m Firaol Asefa, an Information Science graduate focused on data entry, customer records, spreadsheet organization and database management.</p>
          <div className="hero-actions"><a className="btn btn-primary" href="#live-demos">Explore live demos <ArrowRight size={17}/></a><button className="btn btn-secondary" onClick={()=>window.print()}><Download size={16}/> Print / save CV</button></div>
          <div className="hero-meta"><span><Globe2 size={15}/> Addis Ababa, Ethiopia</span><span><ShieldCheck size={15}/> Fictional demo data · Privacy aware</span></div>
        </div>
        <div className="hero-panel"><div className="panel-top"><span>PORTFOLIO OVERVIEW</span><span className="live-dot">LIVE DEMOS</span></div>
          <div className="overview-title">Practical work, not just claims.</div><p className="muted">Explore four browser-based demonstrations built to show data handling workflows.</p>
          <div className="overview-grid"><button onClick={()=>chooseDemo('excel')}><FileSpreadsheet/><b>01</b><span>Excel cleaning</span><small>Normalize · Deduplicate</small></button><button onClick={()=>chooseDemo('sheets')}><Table2/><b>02</b><span>Sheets tracker</span><small>Validate · Update</small></button><button onClick={()=>chooseDemo('crm')}><ClipboardList/><b>03</b><span>CRM records</span><small>Create · Search · Follow up</small></button><button onClick={()=>chooseDemo('sql')}><Database/><b>04</b><span>SQL lab</span><small>Query · Insert · Update</small></button></div>
          <div className="panel-foot"><span className="mini-avatar">FA</span><span><b>Firaol Asefa</b><small>Information Science · Wollega University</small></span><BadgeCheck className="verified-icon"/></div>
        </div>
      </section>

      <section className="trust-strip"><div><b>BSc</b><span>Information Science</span></div><div><b>3.00 / 4.00</b><span>University CGPA</span></div><div><b>4</b><span>Interactive demonstrations</span></div><div><b>2024</b><span>Graduation year</span></div></section>

      <section className="section-wrap intro-section" id="about"><div className="section-kicker">01 / ABOUT ME</div><div className="two-col"><div><h2>Organized information is <em>valuable information.</em></h2></div><div className="intro-text"><p>I graduated with a Bachelor of Science in Information Science from Wollega University in 2024. My background combines information management, customer communication and practical work with business tools.</p><p>At Sancho’s Real Estate, I supported digital marketing and social media activities, handled customer inquiries and worked with spreadsheets, CRM and business management systems. I’m now building a focused portfolio to demonstrate practical data handling skills to employers.</p><div className="text-link-row"><a href="mailto:fraolasefa0941@gmail.com">Contact about a role <ArrowUpRight size={15}/></a><a href="https://github.com/fraalas" target="_blank" rel="noreferrer">GitHub profile <ArrowUpRight size={15}/></a></div></div></div></section>

      <section className="skills-section" id="skills"><div className="section-wrap"><div className="section-kicker">02 / CAPABILITIES</div><div className="section-heading"><div><h2>Tools I work with</h2><p className="muted">A practical toolkit for accurate records and accessible information.</p></div></div>
        <div className="skill-grid"><article className="skill-card"><FileSpreadsheet/><h3>Spreadsheets</h3><p>Microsoft Excel, Google Sheets, data entry, sorting, filtering, formatting and structured reports.</p><span>Excel · Google Sheets · Office</span></article><article className="skill-card"><Database/><h3>Data & databases</h3><p>Database fundamentals, SQL queries, structured records and introductory Supabase workflows.</p><span>SQL · Supabase · Data quality</span></article><article className="skill-card"><ClipboardList/><h3>Business records</h3><p>Customer information, CRM record updates, inquiry organization and digital document handling.</p><span>CRM · Record keeping · Filing</span></article><article className="skill-card"><UserRound/><h3>Work habits</h3><p>Customer communication, organization, attention to detail, collaboration and willingness to learn.</p><span>Communication · Accuracy · Teamwork</span></article></div>
      </div></section>

      <section className="demo-section section-wrap" id="live-demos"><div className="section-kicker">03 / INTERACTIVE WORK SAMPLES</div><div className="section-heading demo-heading"><div><h2>Try the work yourself.</h2><p className="muted">These demos use fictional sample data. Change records, run actions and see the results update instantly.</p></div><span className="demo-disclaimer"><ShieldCheck size={15}/> No real customer data</span></div>
        <div className="demo-tabs">{demoTabs.map(([id,label,short])=><button key={id} className={demo===id?'active':''} onClick={()=>setDemo(id)}><span>{short}</span>{label}</button>)}</div>
        <div className="demo-workspace">
          {demo==='excel'&&<div className="demo-content"><div className="demo-title-row"><div><div className="demo-label">DEMO 01 · SPREADSHEET CLEANING</div><h3>Customer data quality</h3><p>Clean inconsistent names, email formats and duplicate records.</p></div><button className="btn btn-outline" onClick={()=>downloadCSV(cleanedRows,'firaol-cleaned-customer-records.csv')}><Download size={15}/> Export CSV</button></div>
            <div className="metric-row"><div className="metric"><small>Source records</small><b>{raw.length}</b></div><div className="metric"><small>Unique records</small><b>{cleanRows(raw).length}</b></div><div className="metric"><small>Duplicates found</small><b className="accent-number">{raw.length-cleanRows(raw).length}</b></div><div className="metric"><small>Data status</small><b className="status-good">Reviewable</b></div></div>
            <div className="toolbar"><div className="search-box"><Search size={16}/><input value={excelQuery} onChange={e=>setExcelQuery(e.target.value)} placeholder="Search name, email or country"/></div><button className="btn btn-primary btn-small" onClick={()=>{setCleaned(cleanRows(raw));addNotice('Data cleaned: spacing, case and duplicate records standardized.')}}><Sparkles size={15}/> Clean & remove duplicates</button><button className="btn btn-outline btn-small" onClick={()=>{setCleaned(null);setExcelQuery('')}}>Reset</button></div>
            <DataTable rows={excelVisible}/><div className="table-note">Showing {excelVisible.length} of {cleanedRows.length} unique records · Duplicate matching uses normalized email addresses.</div>
            <div className="explain-box"><b>What this demonstrates</b><span>Text normalization, duplicate detection, search, structured columns and CSV export. The original source data is preserved separately in the demo state.</span></div>
          </div>}
          {demo==='sheets'&&<div className="demo-content"><div className="demo-title-row"><div><div className="demo-label">DEMO 02 · SPREADSHEET TRACKER</div><h3>Customer follow-up tracker</h3><p>Add a record, update its status and filter the working list.</p></div><button className="btn btn-outline" onClick={()=>downloadCSV(sheetRows,'firaol-customer-tracker.csv')}><Download size={15}/> Export CSV</button></div>
            <div className="metric-row"><div className="metric"><small>Total contacts</small><b>{sheetRows.length}</b></div><div className="metric"><small>New</small><b>{sheetRows.filter(r=>r.status==='New').length}</b></div><div className="metric"><small>Qualified</small><b>{sheetRows.filter(r=>r.status==='Qualified').length}</b></div><div className="metric"><small>Closed</small><b>{sheetRows.filter(r=>r.status==='Closed').length}</b></div></div>
            <div className="add-form"><input value={newName} onChange={e=>setNewName(e.target.value)} placeholder="Customer name"/><input value={newEmail} onChange={e=>setNewEmail(e.target.value)} placeholder="customer@example.com"/><select value={newCountry} onChange={e=>setNewCountry(e.target.value)}><option>Ethiopia</option><option>United States</option><option>United Kingdom</option><option>Canada</option><option>Italy</option></select><button className="btn btn-primary btn-small" onClick={()=>addCustomer('sheets')}><Plus size={15}/> Add record</button></div>
            <div className="toolbar"><div className="search-box"><Search size={16}/><input value={sheetQuery} onChange={e=>setSheetQuery(e.target.value)} placeholder="Search tracker"/></div><span className="helper-text"><Filter size={14}/> Change status directly in the table</span></div>
            <div className="table-wrap"><table><thead><tr><th>ID</th><th>Customer</th><th>Email</th><th>Country</th><th>Lead status</th></tr></thead><tbody>{sheetVisible.map(r=><tr key={r.id}><td>#{r.id}</td><td className="name-cell">{r.name}</td><td>{r.email}</td><td>{r.country}</td><td><select className="status-select" value={r.status} onChange={e=>setSheetRows(p=>p.map(x=>x.id===r.id?{...x,status:e.target.value}:x))}>{statuses.map(s=><option key={s}>{s}</option>)}</select></td></tr>)}</tbody></table></div>
            <div className="explain-box"><b>What this demonstrates</b><span>Structured customer tracking, input validation, dropdown status updates, live summary counts, filtering and CSV export.</span></div>
          </div>}
          {demo==='crm'&&<div className="demo-content"><div className="demo-title-row"><div><div className="demo-label">DEMO 03 · CUSTOMER RELATIONSHIP RECORDS</div><h3>Mini CRM workspace</h3><p>Create customer records, search the list and manage follow-up status.</p></div><div className="crm-count"><b>{crmRows.length}</b><span>customer records</span></div></div>
            <div className="metric-row"><div className="metric"><small>Total customers</small><b>{crmRows.length}</b></div><div className="metric"><small>Qualified leads</small><b>{qualified}</b></div><div className="metric"><small>Follow-ups</small><b>{crmRows.filter(r=>r.status==='Follow-up').length}</b></div><div className="metric"><small>Closed</small><b>{crmRows.filter(r=>r.status==='Closed').length}</b></div></div>
            <div className="crm-form"><div className="form-heading">Register a new customer <span>All fields required except phone</span></div><div className="add-form"><input value={newName} onChange={e=>setNewName(e.target.value)} placeholder="Full name"/><input value={newEmail} onChange={e=>setNewEmail(e.target.value)} placeholder="Email address"/><select value={newCountry} onChange={e=>setNewCountry(e.target.value)}><option>Ethiopia</option><option>United States</option><option>United Kingdom</option><option>Canada</option><option>Italy</option></select><button className="btn btn-primary btn-small" onClick={()=>addCustomer('crm')}><Plus size={15}/> Save customer</button></div></div>
            <div className="toolbar"><div className="search-box"><Search size={16}/><input value={crmQuery} onChange={e=>setCrmQuery(e.target.value)} placeholder="Find customer by name, email or country"/></div><button className="btn btn-outline btn-small" onClick={()=>downloadCSV(crmRows,'firaol-crm-records.csv')}><Download size={15}/> Export records</button></div>
            <div className="table-wrap"><table><thead><tr><th>Record</th><th>Customer</th><th>Email</th><th>Country</th><th>Status</th></tr></thead><tbody>{crmVisible.map(r=><tr key={r.id}><td>#{r.id}</td><td className="name-cell">{r.name}</td><td>{r.email}</td><td>{r.country}</td><td><select className="status-select" value={r.status} onChange={e=>setCrmRows(p=>p.map(x=>x.id===r.id?{...x,status:e.target.value}:x))}>{statuses.map(s=><option key={s}>{s}</option>)}</select></td></tr>)}</tbody></table></div>
            <div className="explain-box"><b>What this demonstrates</b><span>Creating, searching, updating and exporting customer records. Changes remain in this browser session; this is a front-end learning demo, not a production CRM.</span></div>
          </div>}
          {demo==='sql'&&<div className="demo-content"><div className="demo-title-row"><div><div className="demo-label">DEMO 04 · DATABASE QUERY PRACTICE</div><h3>SQL learning console</h3><p>Run supported SQL examples against the sample customer table in this browser.</p></div><div className="sql-chip"><Database size={15}/> customers</div></div>
            <div className="sql-layout"><div className="sql-editor"><div className="editor-top"><span><span className="editor-dot"/> SQL EDITOR</span><span>Practice mode</span></div><textarea spellCheck={false} value={sqlInput} onChange={e=>setSqlInput(e.target.value)} aria-label="SQL query editor"/><div className="editor-actions"><button className="btn btn-primary btn-small" onClick={runSQL}><Terminal size={15}/> Run query</button><button className="btn btn-outline btn-small" onClick={()=>{setSqlInput('SELECT * FROM customers LIMIT 6;');setSqlResult(null);setSqlMessage('Ready to run a sample query.')}}>Reset</button></div>
              <div className="query-examples"><b>Try an example</b><button onClick={()=>setSqlInput('SELECT * FROM customers LIMIT 6;')}>SELECT * FROM customers LIMIT 6;</button><button onClick={()=>setSqlInput("SELECT * FROM customers WHERE status = 'Qualified';")}>SELECT with WHERE status = 'Qualified'</button><button onClick={()=>setSqlInput("INSERT INTO customers (name, email, country, status) VALUES ('Demo User', 'demo.user@example.com', 'Ethiopia', 'New');")}>INSERT a new customer record</button><button onClick={()=>setSqlInput("UPDATE customers SET status = 'Qualified' WHERE id = 101;")}>UPDATE a record by ID</button><button onClick={()=>setSqlInput('SELECT COUNT(*) FROM customers;')}>COUNT matching records</button></div>
            </div><div className="sql-output"><div className="output-top"><b>Query output</b><span className="success-label"><Check size={13}/> {sqlMessage.startsWith('Query successful')||sqlMessage.startsWith('1 row')?'Executed':'Ready'}</span></div><p className="sql-message">{sqlMessage}</p>{sqlResult&&<><div className="output-count">{sqlCount} row(s) returned</div><DataTable rows={sqlResult}/></>}</div></div>
            <div className="explain-box"><b>What this demonstrates</b><span>Basic SELECT, WHERE, LIMIT, COUNT, INSERT and UPDATE patterns. This is a constrained SQL teaching simulator, not a live database server.</span></div>
          </div>}
        </div>
      </section>

      <section className="section-wrap experience-section" id="experience"><div className="section-kicker">04 / BACKGROUND</div><div className="two-col"><div><h2>Education &<br/><em>experience.</em></h2><p className="muted">A foundation in information systems and real business workflows.</p></div><div className="timeline"><article><span className="timeline-date">2025 — 2026</span><h3>Digital Marketing & Social Media Management</h3><b>Sancho’s Real Estate · Addis Ababa</b><p>Supported customer communication and digital business operations; worked with spreadsheets, CRM and company management systems to organize information and support reporting.</p></article><article><span className="timeline-date">JUL — SEP 2023</span><h3>IT Intern · Network Installation</h3><b>Awash International Bank · Ethiopia</b><p>Completed an IT internship and gained workplace experience in technical support activities, procedures and teamwork.</p></article><article><span className="timeline-date">2024</span><h3>BSc Information Science</h3><b>Wollega University · Ethiopia</b><p>CGPA 3.00 / 4.00 · Exit examination 72%. Academic foundation in information organization, information systems and database concepts.</p></article><article><span className="timeline-date">PROFESSIONAL DEVELOPMENT</span><h3>Data Science & Digital Marketing</h3><b>Certification and ongoing learning</b><p>Data Science certification; Google Digital Garage digital marketing learning in progress.</p></article></div></div></section>

      <section className="cv-section"><div className="section-wrap cv-inner"><div><div className="section-kicker">05 / CV</div><h2>Let’s make the next<br/><em>connection count.</em></h2><p>Print or save this portfolio profile as a PDF. For a formal application, I can also provide a tailored one-page CV.</p></div><button className="btn btn-light" onClick={()=>window.print()}><Download size={17}/> Print / save profile as PDF</button></div></section>

      <section className="contact-section section-wrap" id="contact"><div className="section-kicker">06 / CONTACT</div><div className="contact-grid"><div><h2>Have a role<br/>in mind?</h2><p className="muted">I’m interested in Data Entry, Data Processing, CRM Support and Administrative Assistant opportunities.</p></div><div className="contact-links"><a href="mailto:fraolasefa0941@gmail.com"><span><Mail/> Email</span><b>fraolasefa0941@gmail.com <ArrowUpRight/></b></a><a href="https://www.linkedin.com/in/firaol-asefa-509251453/" target="_blank" rel="noreferrer"><span><BriefcaseBusiness/> LinkedIn</span><b>Connect professionally <ArrowUpRight/></b></a><a href="https://github.com/fraalas" target="_blank" rel="noreferrer"><span><Github/> GitHub</span><b>View code and projects <ArrowUpRight/></b></a></div></div></section>
    </main>
    <footer><a className="brand footer-brand" href="#home"><span className="brand-mark">FA</span><span>Firaol Asefa<small>DATA & INFORMATION SERVICES</small></span></a><span>© {new Date().getFullYear()} Firaol Asefa · Built with care in Ethiopia</span><a href="#home">Back to top ↑</a></footer>
    {notice&&<div className="toast"><Check size={16}/>{notice}</div>}
  </div>
}

function DataTable({rows}:{rows:Customer[]}){
 return <div className="table-wrap"><table><thead><tr><th>ID</th><th>Customer</th><th>Email</th><th>Country</th><th>Status</th></tr></thead><tbody>{rows.map(r=><tr key={r.id}><td>#{r.id}</td><td className="name-cell">{r.name}</td><td>{r.email}</td><td>{r.country}</td><td><span className={'status-pill '+r.status.toLowerCase().replace(/[^a-z]+/g,'-')}>{r.status}</span></td></tr>)}</tbody></table>{rows.length===0&&<div className="empty-state">No matching records. Try another search.</div>}</div>
}
export default App