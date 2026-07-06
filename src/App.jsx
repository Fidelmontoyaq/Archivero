import React, { useState, useMemo } from "react";
import { colegios } from "./components/data";

export default function App() {
  const [busqueda, setBusqueda] = useState("");
  const [resultado, setResultado] = useState(null);

  // Función para quitar tildes y normalizar texto
  const normalizar = (texto) => {
    return (texto || "").toString().toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  };

  const sugerencias = useMemo(() => {
    if (busqueda.length < 1) return [];
    const term = normalizar(busqueda);
    
    return colegios.filter(c => 
      normalizar(c.nombre).includes(term) || 
      normalizar(c.codigo).includes(term) ||
      normalizar(c.fiscalizador).includes(term) ||
      normalizar(c.contrato).includes(term) // También permite buscar por número de contrato si lo deseas
    ).slice(0, 5);
  }, [busqueda]);

  // Lógica de conversión dinámica de ubicaciones
  const datosVisuales = useMemo(() => {
    if (!resultado) return null;

    let muebleVisual = resultado.mueble;
    let filaVisual = resultado.fila;
    let columnaVisual = resultado.columna;

    if (resultado.fila > 3) {
      muebleVisual = 1; // Izquierda
      filaVisual = resultado.fila - 3;
    } else {
      muebleVisual = 2; // Derecha
    }

    return {
      mueble: muebleVisual,
      fila: filaVisual,
      columna: columnaVisual
    };
  }, [resultado]);

  // Función para resetear completamente el estado (Acción de retroceder/limpiar)
  const manejarRetroceso = () => {
    setBusqueda("");
    setResultado(null);
  };

  const renderMueble = (muebleId) => (
    <div className="flex-1 bg-slate-300 border-4 border-slate-400 rounded-lg p-1 shadow-inner">
      <p className="text-[9px] font-bold text-slate-600 text-center uppercase mb-1">
        {muebleId === 1 ? 'IZQUIERDA' : 'DERECHA'}
      </p>
      <div className="grid grid-cols-9 gap-[2px]">
        {[...Array(27)].map((_, i) => {
          const f = Math.floor(i / 9) + 1;
          const c = (i % 9) + 1;
          
          const esActivo = 
            datosVisuales?.mueble === muebleId && 
            datosVisuales?.fila === f && 
            datosVisuales?.columna === c;

          return (
            <div key={i} className={`h-10 w-full rounded-[2px] transition-all duration-300 
              ${esActivo ? 'bg-red-600 animate-pulse shadow-lg ring-1 ring-white' : 'bg-red-950'}`} 
            />
          );
        })}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4 font-sans">
      <div className="w-full max-w-sm bg-white rounded-3xl shadow-2xl p-6 border border-slate-200">
        
        {/* Cabecera con opción de Retroceder */}
        <div className="flex items-center justify-between mb-6">
          <button 
            onClick={manejarRetroceso}
            className="p-2 -ml-2 rounded-full text-slate-500 hover:bg-slate-100 hover:text-slate-800 transition-colors"
            title="Retroceder / Limpiar"
          >
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-5 h-5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5 3 12m0 0 7.5-7.5M3 12h18" />
            </svg>
          </button>
          <h1 className="text-xl font-bold text-slate-800 text-center flex-1 pr-6">Archivo Central</h1>
        </div>
        
        {/* Barra de búsqueda con botón "X" para borrar */}
        <div className="relative mb-6">
          <input
            className="w-full p-4 pr-12 bg-slate-50 rounded-2xl border border-slate-200 outline-none focus:ring-2 focus:ring-blue-400 text-sm shadow-sm"
            placeholder="Colegio, Código, Contrato o Fiscalizador..."
            value={busqueda}
            onChange={(e) => { setBusqueda(e.target.value); setResultado(null); }}
          />
          
          {/* Botón X para borrar el texto ingresado */}
          {busqueda.length > 0 && (
            <button 
              onClick={() => { setBusqueda(""); setResultado(null); }}
              className="absolute right-4 top-1/2 -translate-y-1/2 p-1 rounded-full text-slate-400 hover:bg-slate-200 hover:text-slate-600 transition-colors"
            >
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-4 h-4">
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
              </svg>
            </button>
          )}
          
          {/* Sugerencias en la búsqueda con Número de Contrato */}
          {sugerencias.length > 0 && !resultado && (
            <div className="absolute w-full mt-2 bg-white border border-slate-200 rounded-2xl shadow-2xl z-50 overflow-hidden">
              {sugerencias.map(c => (
                <button 
                  key={c.codigo} 
                  className="w-full text-left p-3 hover:bg-blue-50 border-b flex flex-col transition-colors" 
                  onClick={() => { setResultado(c); setBusqueda(c.nombre); }}
                >
                  <div className="flex justify-between w-full">
                    <span className="font-bold text-slate-800 text-sm">{c.nombre}</span>
                    <span className="text-blue-600 font-mono text-xs font-bold">{c.codigo}</span>
                  </div>
                  <div className="flex justify-between w-full text-slate-500 text-[11px] italic mt-0.5">
                    <span>Fiscalizador: {c.fiscalizador || "Sin asignar"}</span>
                    <span className="text-slate-600 font-medium font-sans">Contrato: {c.contrato || "N/A"}</span>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="flex gap-2 mb-6">
          {renderMueble(1)}
          {renderMueble(2)}
        </div>

        {resultado && datosVisuales && (
          <div className="bg-slate-800 text-white p-5 rounded-2xl space-y-3 animate-in slide-in-from-bottom-4 duration-300 shadow-xl">
            <div className="flex justify-between items-start">
              <p className="font-bold text-base">{resultado.nombre}</p>
              <button onClick={manejarRetroceso} className="text-slate-400 hover:text-white">✕</button>
            </div>
            
            <div className="grid grid-cols-2 gap-2 text-xs">
              <p className="text-slate-400">N° de Contrato:</p>
              <p className="font-semibold text-green-400">{resultado.contrato || "Sin especificar"}</p>

              <p className="text-slate-400">Mueble Visual:</p>
              <p className="font-semibold">{datosVisuales.mueble === 1 ? 'IZQUIERDA' : 'DERECHA'}</p>
              
              <p className="text-slate-400">Ubicación Real:</p>
              <p className="font-semibold">Fila {resultado.fila} / Col {resultado.columna}</p>
              
              <p className="text-slate-400">Ubicación Mueble:</p>
              <p className="font-semibold text-yellow-400">Fila {datosVisuales.fila} / Col {datosVisuales.columna}</p>
              
              <p className="text-slate-400">Fiscalizador:</p>
              <p className="font-semibold text-blue-300">{resultado.fiscalizador || "Sin asignar"}</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
