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
      normalizar(c.fiscalizador).includes(term)
    ).slice(0, 5);
  }, [busqueda]);

  // LÓGICA DE CONVERSIÓN DINÁMICA
  // Convertimos los datos guardados al comportamiento visual que pides
  const datosVisuales = useMemo(() => {
    if (!resultado) return null;

    let muebleVisual = resultado.mueble; // Por defecto el original
    let filaVisual = resultado.fila;
    let columnaVisual = resultado.columna;

    // Si la fila original es mayor a 3, pasa al mueble de la IZQUIERDA (1)
    // y se reinicia la cuenta de la fila (Fila 4 -> Fila 1 del izquierdo, etc.)
    if (resultado.fila > 3) {
      muebleVisual = 1; // Izquierda
      filaVisual = resultado.fila - 3; // Ajusta fila (4->1, 5->2, 6->3)
    } else {
      // Si está entre las filas 1 y 3, por defecto indicas que va a la DERECHA (2)
      muebleVisual = 2; // Derecha
    }

    return {
      mueble: muebleVisual,
      fila: filaVisual,
      columna: columnaVisual
    };
  }, [resultado]);

  const renderMueble = (muebleId) => (
    <div className="flex-1 bg-slate-300 border-4 border-slate-400 rounded-lg p-1 shadow-inner">
      <p className="text-[9px] font-bold text-slate-600 text-center uppercase mb-1">
        {muebleId === 1 ? 'IZQUIERDA' : 'DERECHA'}
      </p>
      <div className="grid grid-cols-9 gap-[2px]">
        {[...Array(27)].map((_, i) => {
          const f = Math.floor(i / 9) + 1;
          const c = (i % 9) + 1;
          
          // Comparamos contra el cálculo visual procesado, no el crudo del resultado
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
        <h1 className="text-xl font-bold text-slate-800 mb-6 text-center">Archivo Central</h1>
        
        <div className="relative mb-6">
          <input
            className="w-full p-4 bg-slate-50 rounded-2xl border border-slate-200 outline-none focus:ring-2 focus:ring-blue-400 text-sm shadow-sm"
            placeholder="Colegio, Código o Fiscalizador..."
            value={busqueda}
            onChange={(e) => { setBusqueda(e.target.value); setResultado(null); }}
          />
          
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
                  <span className="text-slate-500 text-[11px] italic">
                    Fiscalizador: {c.fiscalizador || "Sin asignar"}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="flex gap-2 mb-6">
          {renderMueble(1)} {/* Mueble Izquierda */}
          {renderMueble(2)} {/* Mueble Derecha */}
        </div>

        {resultado && datosVisuales && (
          <div className="bg-slate-800 text-white p-5 rounded-2xl space-y-3 animate-in slide-in-from-bottom-4 duration-300 shadow-xl">
            <div className="flex justify-between items-start">
              <p className="font-bold text-base">{resultado.nombre}</p>
              <button onClick={() => {setResultado(null); setBusqueda("")}} className="text-slate-400 hover:text-white">✕</button>
            </div>
            
            <div className="grid grid-cols-2 gap-2 text-xs">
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
