import React,{useEffect,useState} from 'react';
import {createRoot} from 'react-dom/client';
import './styles.css';

const API='http://localhost:4000/api';
const pages=['Dashboard','Nuevo préstamo','Devoluciones','Historial','Inventario','Habitaciones','Usuarios','Reportes','QR','Estadísticas'];

function App(){
 const [token,setToken]=useState(localStorage.getItem('token')||'');
 const [page,setPage]=useState('Dashboard');
 const [data,setData]=useState({});
 const [form,setForm]=useState({username:'admin',password:'admin123'});
 const auth={headers:{Authorization:`Bearer ${token}`,'Content-Type':'application/json'}};
 const load=async()=>{if(!token)return; const r=await fetch(`${API}/dashboard`,auth); setData(await r.json())};
 useEffect(()=>{load()},[token]);
 const login=async(e)=>{e.preventDefault(); const r=await fetch(`${API}/login`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(form)}); const j=await r.json(); if(j.token){localStorage.setItem('token',j.token);setToken(j.token)} else alert(j.error||'Error')};
 if(!token) return <div className="loginWrap"><form className="card login" onSubmit={login}><h1>Hotel Activos</h1><p>Control de préstamos e inventario</p><input value={form.username} onChange={e=>setForm({...form,username:e.target.value})} placeholder="Usuario"/><input type="password" value={form.password} onChange={e=>setForm({...form,password:e.target.value})} placeholder="Contraseña"/><button>Ingresar</button><small>Demo: admin / admin123</small></form></div>;
 return <div className="app"><aside><h2>Hotel Activos</h2>{pages.map(p=><button key={p} className={page===p?'active':''} onClick={()=>setPage(p)}>{p}</button>)}<button onClick={()=>{localStorage.removeItem('token');setToken('')}}>Salir</button></aside><main><header><h1>{page}</h1></header><Content page={page} data={data} auth={auth} reload={load}/></main></div>
}

function Content({page,data,auth,reload}){
 const [rooms,setRooms]=useState([]),[assets,setAssets]=useState([]),[loans,setLoans]=useState([]),[users,setUsers]=useState([]),[qr,setQr]=useState('');
 const fetchAll=async()=>{for(const [u,s] of [['rooms',setRooms],['assets',setAssets],['loans',setLoans],['users',setUsers]]){const r=await fetch(`${API}/${u}`,auth);s(await r.json())}}
 useEffect(()=>{fetchAll()},[page]);
 if(page==='Dashboard') return <><div className="grid4"><Kpi t="Disponibles" v={data.available}/><Kpi t="Prestados" v={data.loaned}/><Kpi t="Préstamos pendientes" v={data.pending}/><Kpi t="Devoluciones hoy" v={data.returnedToday}/></div><Table loans={data.recent||[]}/></>;
 if(page==='Nuevo préstamo') return <LoanForm rooms={rooms} assets={assets} auth={auth} done={()=>{reload();fetchAll()}}/>;
 if(page==='Devoluciones') return <Returns loans={loans} auth={auth} done={()=>{reload();fetchAll()}}/>;
 if(page==='Historial') return <Table loans={loans}/>;
 if(page==='Inventario') return <Inventory assets={assets} auth={auth} done={fetchAll}/>;
 if(page==='Habitaciones') return <Rooms rooms={rooms} auth={auth} done={fetchAll}/>;
 if(page==='Usuarios') return <Users users={users} auth={auth} done={fetchAll}/>;
 if(page==='Reportes') return <Reports loans={loans}/>;
 if(page==='QR') return <QR assets={assets} auth={auth} qr={qr} setQr={setQr}/>;
 if(page==='Estadísticas') return <Stats loans={loans} assets={assets}/>;
}
const Kpi=({t,v})=><div className="card kpi"><span>{t}</span><strong>{v??0}</strong></div>;
const Table=({loans=[]})=><div className="card"><table><thead><tr><th>Folio</th><th>Habitación</th><th>Huésped</th><th>Activo</th><th>Cant.</th><th>Estado</th></tr></thead><tbody>{loans.map(x=><tr key={x.id}><td>{x.folio}</td><td>{x.room}</td><td>{x.guest}</td><td>{x.asset}</td><td>{x.qty}</td><td><span className={'status '+x.status}>{x.status}</span></td></tr>)}</tbody></table></div>;
function LoanForm({rooms,assets,auth,done}){const [f,setF]=useState({room_id:'',guest:'',phone:'',asset_id:'',qty:1,cards_received:1});const submit=async e=>{e.preventDefault();const r=await fetch(`${API}/loans`,{...auth,method:'POST',body:JSON.stringify(f)});const j=await r.json(); if(r.ok){alert(`Préstamo ${j.folio} registrado`);setF({room_id:'',guest:'',phone:'',asset_id:'',qty:1,cards_received:1});done()}else alert(j.error)};return <form className="card form" onSubmit={submit}><select required value={f.room_id} onChange={e=>setF({...f,room_id:e.target.value})}><option value="">Habitación</option>{rooms.map(r=><option value={r.id}>{r.number}</option>)}</select><input required placeholder="Nombre del huésped" value={f.guest} onChange={e=>setF({...f,guest:e.target.value})}/><input placeholder="Teléfono" value={f.phone} onChange={e=>setF({...f,phone:e.target.value})}/><select required value={f.asset_id} onChange={e=>setF({...f,asset_id:e.target.value})}><option value="">Activo</option>{assets.map(a=><option value={a.id}>{a.name} ({a.available} disp.)</option>)}</select><input type="number" min="1" value={f.qty} onChange={e=>setF({...f,qty:+e.target.value})}/><input type="number" min="0" value={f.cards_received} onChange={e=>setF({...f,cards_received:+e.target.value})}/><button>Registrar préstamo</button></form>}
function Returns({loans,auth,done}){const pending=loans.filter(x=>x.status==='Prestado'); const ret=async id=>{const r=await fetch(`${API}/loans/${id}/return`,{...auth,method:'POST'});if(r.ok)done()};return <div className="cards">{pending.map(x=><div className="card"><h3>{x.guest}</h3><p>Hab. {x.room} · {x.asset} x{x.qty}</p><p>{x.folio}</p><button onClick={()=>ret(x.id)}>Registrar devolución</button></div>)}</div>}
function Inventory({assets,auth,done}){const [f,setF]=useState({name:'',category:'',total:1});const add=async e=>{e.preventDefault();await fetch(`${API}/assets`,{...auth,method:'POST',body:JSON.stringify(f)});setF({name:'',category:'',total:1});done()};return <><form className="card inline" onSubmit={add}><input placeholder="Activo" value={f.name} onChange={e=>setF({...f,name:e.target.value})}/><input placeholder="Categoría" value={f.category} onChange={e=>setF({...f,category:e.target.value})}/><input type="number" min="1" value={f.total} onChange={e=>setF({...f,total:+e.target.value})}/><button>Agregar</button></form><div className="cards">{assets.map(a=><div className="card"><h3>{a.name}</h3><p>{a.category}</p><b>{a.available}/{a.total} disponibles</b></div>)}</div></>}
function Rooms({rooms,auth,done}){const [n,setN]=useState('');const add=async e=>{e.preventDefault();await fetch(`${API}/rooms`,{...auth,method:'POST',body:JSON.stringify({number:n})});setN('');done()};return <><form className="card inline" onSubmit={add}><input placeholder="Número de habitación" value={n} onChange={e=>setN(e.target.value)}/><button>Agregar</button></form><div className="cards">{rooms.map(r=><div className="card"><h3>Habitación {r.number}</h3><p>{r.status}</p></div>)}</div></>}
function Users({users,auth,done}){const [f,setF]=useState({name:'',username:'',password:'',role:'Recepción'});const add=async e=>{e.preventDefault();await fetch(`${API}/users`,{...auth,method:'POST',body:JSON.stringify(f)});setF({name:'',username:'',password:'',role:'Recepción'});done()};return <><form className="card form" onSubmit={add}><input placeholder="Nombre" onChange={e=>setF({...f,name:e.target.value})}/><input placeholder="Usuario" onChange={e=>setF({...f,username:e.target.value})}/><input type="password" placeholder="Contraseña" onChange={e=>setF({...f,password:e.target.value})}/><select onChange={e=>setF({...f,role:e.target.value})}><option>Recepción</option><option>Supervisor</option><option>Administrador</option></select><button>Crear usuario</button></form><div className="cards">{users.map(u=><div className="card"><h3>{u.name}</h3><p>{u.username} · {u.role}</p></div>)}</div></>}
const Reports=({loans})=>{const csv=()=>{const rows=[['Folio','Habitacion','Huesped','Telefono','Activo','Cantidad','Estado'],...loans.map(x=>[x.folio,x.room,x.guest,x.phone,x.asset,x.qty,x.status])];const blob=new Blob([rows.map(r=>r.join(',')).join('\n')],{type:'text/csv'});const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='reporte-prestamos.csv';a.click()};return <div className="card"><h3>Reporte de préstamos</h3><p>Total de movimientos: {loans.length}</p><button onClick={csv}>Descargar CSV</button></div>}
function QR({assets,auth,qr,setQr}){const gen=async id=>{const r=await fetch(`${API}/assets/${id}/qr`,auth);const j=await r.json();setQr(j.qr)};return <div className="cards">{assets.map(a=><div className="card"><h3>{a.name}</h3><button onClick={()=>gen(a.id)}>Generar QR</button></div>)}{qr&&<div className="card"><img className="qr" src={qr}/></div>}</div>}
const Stats=({loans,assets})=>{const active=loans.filter(x=>x.status==='Prestado').length,returned=loans.filter(x=>x.status==='Devuelto').length,total=assets.reduce((s,a)=>s+a.total,0),avail=assets.reduce((s,a)=>s+a.available,0);return <div className="grid4"><Kpi t="Movimientos" v={loans.length}/><Kpi t="Préstamos activos" v={active}/><Kpi t="Devueltos" v={returned}/><Kpi t="Stock disponible" v={`${avail}/${total}`}/></div>}
createRoot(document.getElementById('root')).render(<App/>);
