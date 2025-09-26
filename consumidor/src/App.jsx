import React, { useEffect, useState } from "react";
import io from "socket.io-client";
import axios from "axios";

const socket = io("http://localhost:3001");

function Cliente() {
  const [chamados, setChamados] = useState([]);

  useEffect(() => {
    axios.get("http://localhost:3001/chamados")
      .then(res => setChamados(res.data))
      .catch(err => console.error(err));
  }, []);

  useEffect(() => {
    socket.on("novo_chamado", (chamado) => {
      setChamados(prev => [...prev, chamado]);
    });

    socket.on("chamados_existentes", (existentes) => {
      setChamados(existentes);
    });

    socket.on("atualizar_chamado", (chamadoAtualizado) => {
      setChamados(prev =>
        prev.map(c => c.id === chamadoAtualizado.id ? chamadoAtualizado : c)
      );
    });

    return () => {
      socket.off("novo_chamado");
      socket.off("chamados_existentes");
      socket.off("atualizar_chamado");
    };
  }, []);

  const fecharChamado = async (id) => {
    try {
      const { data } = await axios.post("http://localhost:3001/fechar-chamado", { id });
      if (data.ok) {
        setChamados(prev =>
          prev.map(c => c.id === id ? { ...c, status: "fechado" } : c)
        );
        alert("Chamado fechado com sucesso!");
      }
    } catch (err) {
      alert("Erro ao fechar chamado: " + (err?.response?.data?.error || err.message));
    }
  };
  
  return (
    <div>
      <h2>📌 Lista de Chamados</h2>
      <ul>
        {chamados.map(c => (
          <li key={c.id} style={{ marginBottom: "12px" }}>
            <strong>{c.usuario}</strong>: {c.descricao} 
            <em> ({c.status})</em>
            {c.status === "aberto" && (
              <button 
                style={{ marginLeft: "12px", padding: "4px 8px", cursor: "pointer" }}
                onClick={() => fecharChamado(c.id)}
              >
                Fechar
              </button>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}

export default Cliente;
