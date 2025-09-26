import React, { useState } from 'react';
import axios from "axios";

const API = "http://localhost:3001";

export default function Cliente() {
  const [usuario, setUsuario] = useState("");
  const [descricao, setDescricao] = useState("");

  const abrirChamado = async (e) => {
    e.preventDefault();
    if (!usuario || !descricao) return alert("Preencha todos os campos!");
    try {
      const payload = { usuario, descricao };
      const { data } = await axios.post(`${API}/abrir-chamado`, payload);
      if (data?.ok) {
        alert("Chamado aberto com sucesso!");
        setUsuario("");
        setDescricao("");
      } else {
        alert("Resposta inesperada do servidor.");
      }
    } catch (e) {
      alert("Erro ao abrir chamado! " + (e?.response?.data?.error || e.message));
    }
  };

  return (
    <div>
      <h2>Abertura de Chamados</h2>
      <form onSubmit={abrirChamado}>
        <label>Seu Nome:</label>
        <input value={usuario} onChange={e => setUsuario(e.target.value)} />
        <label>Descrição do Problema:</label>
        <textarea value={descricao} onChange={e => setDescricao(e.target.value)} />
        <button type="submit">Abrir Chamado</button>
      </form>
    </div>
  );
}
