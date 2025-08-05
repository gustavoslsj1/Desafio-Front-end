import type {
  Formulario,
  Pergunta,
  OpcoesRespostas,
  RespostaUsuario,
} from "@/global/types/database";

class Database {
  private getFromStorage<T>(key: string): T[] {
    if (typeof window === "undefined") return [];
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : [];
  }

  private saveToStorage<T>(key: string, data: T[]): void {
    if (typeof window === "undefined") return;
    localStorage.setItem(key, JSON.stringify(data));
  }

  saveFormulario(formulario: Formulario): void {
    const formularios = this.getFromStorage<Formulario>("formularios");
    const existingIndex = formularios.findIndex((f) => f.id === formulario.id);

    if (existingIndex >= 0) {
      formularios[existingIndex] = formulario;
    } else {
      formularios.push(formulario);
    }

    this.saveToStorage("formularios", formularios);
  }

  getFormularios(): Formulario[] {
    return this.getFromStorage<Formulario>("formularios");
  }

  getFormularioById(id: string): Formulario | null {
    const formularios = this.getFromStorage<Formulario>("formularios");
    return formularios.find((f) => f.id === id) || null;
  }

  deleteFormulario(id: string): void {
    const formularios = this.getFromStorage<Formulario>("formularios");
    const filtered = formularios.filter((f) => f.id !== id);
    this.saveToStorage("formularios", filtered);

    const perguntas = this.getFromStorage<Pergunta>("perguntas");
    const perguntasFiltered = perguntas.filter((p) => p.id_formulario !== id);
    this.saveToStorage("perguntas", perguntasFiltered);

    const perguntasIds = perguntas
      .filter((p) => p.id_formulario === id)
      .map((p) => p.id);
    const opcoes = this.getFromStorage<OpcoesRespostas>("opcoes");
    const opcoesFiltered = opcoes.filter(
      (o) => !perguntasIds.includes(o.id_pergunta)
    );
    this.saveToStorage("opcoes", opcoesFiltered);
  }

  savePergunta(pergunta: Pergunta): void {
    const perguntas = this.getFromStorage<Pergunta>("perguntas");
    const existingIndex = perguntas.findIndex((p) => p.id === pergunta.id);

    if (existingIndex >= 0) {
      perguntas[existingIndex] = pergunta;
    } else {
      perguntas.push(pergunta);
    }

    this.saveToStorage("perguntas", perguntas);
  }

  getPerguntasByFormulario(formularioId: string): Pergunta[] {
    const perguntas = this.getFromStorage<Pergunta>("perguntas");
    return perguntas
      .filter((p) => p.id_formulario === formularioId)
      .sort((a, b) => a.ordem - b.ordem);
  }

  deletePergunta(id: string): void {
    const perguntas = this.getFromStorage<Pergunta>("perguntas");
    const filtered = perguntas.filter((p) => p.id !== id);
    this.saveToStorage("perguntas", filtered);

    const opcoes = this.getFromStorage<OpcoesRespostas>("opcoes");
    const opcoesFiltered = opcoes.filter((o) => o.id_pergunta !== id);
    this.saveToStorage("opcoes", opcoesFiltered);
  }

  saveOpcaoResposta(opcao: OpcoesRespostas): void {
    const opcoes = this.getFromStorage<OpcoesRespostas>("opcoes");
    const existingIndex = opcoes.findIndex((o) => o.id === opcao.id);

    if (existingIndex >= 0) {
      opcoes[existingIndex] = opcao;
    } else {
      opcoes.push(opcao);
    }

    this.saveToStorage("opcoes", opcoes);
  }

  getOpcoesByPergunta(perguntaId: string): OpcoesRespostas[] {
    const opcoes = this.getFromStorage<OpcoesRespostas>("opcoes");
    return opcoes
      .filter((o) => o.id_pergunta === perguntaId)
      .sort((a, b) => a.ordem - b.ordem);
  }

  deleteOpcaoResposta(id: string): void {
    const opcoes = this.getFromStorage<OpcoesRespostas>("opcoes");
    const filtered = opcoes.filter((o) => o.id !== id);
    this.saveToStorage("opcoes", filtered);
  }

  saveResposta(resposta: RespostaUsuario): void {
    const respostas = this.getFromStorage<RespostaUsuario>("respostas");
    respostas.push(resposta);
    this.saveToStorage("respostas", respostas);
  }

  getRespostasByFormulario(formularioId: string): RespostaUsuario[] {
    const respostas = this.getFromStorage<RespostaUsuario>("respostas");
    return respostas.filter((r) => r.id_formulario === formularioId);
  }

  getResponseCount(formularioId: string): number {
    return this.getRespostasByFormulario(formularioId).length;
  }
}
export const db = new Database();
