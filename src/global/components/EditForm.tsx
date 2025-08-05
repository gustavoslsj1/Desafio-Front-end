"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { Button } from "@/global/components/ui/button";
import { Input } from "@/global/components/ui/input";
import { Label } from "@/global/components/ui/label";
import { Textarea } from "@/global/components/ui/textarea";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/global/components/ui/card";

import { Plus, ArrowLeft, Save } from "lucide-react";
import Link from "next/link";
import type {
  Formulario,
  Pergunta,
  OpcoesRespostas,
  TipoPergunta,
} from "@/global/types/database";
import { db } from "@/lib/database";
import PerguntaEditor from "./PerguntaEditor";

export default function EditFormPage() {
  const params = useParams();
  const router = useRouter();
  const [formulario, setFormulario] = useState<Formulario | null>(null);
  const [perguntas, setPerguntas] = useState<Pergunta[]>([]);
  const [opcoes, setOpcoes] = useState<Record<string, OpcoesRespostas[]>>({});

  useEffect(() => {
    const formId = params.id as string;
    const form = db.getFormularioById(formId);

    if (form) {
      setFormulario(form);
      const perguntasForm = db.getPerguntasByFormulario(formId);
      setPerguntas(perguntasForm);

      const opcoesMap: Record<string, OpcoesRespostas[]> = {};
      perguntasForm.forEach((pergunta) => {
        opcoesMap[pergunta.id] = db.getOpcoesByPergunta(pergunta.id);
      });
      setOpcoes(opcoesMap);
    }

  }, [params.id]);

  const addPergunta = () => {
    if (!formulario) return;

    const newPergunta: Pergunta = {
      id: `pergunta_${Date.now()}`,
      id_formulario: formulario.id,
      titulo: "",
      codigo: `P${perguntas.length + 1}`,
      orientacao_resposta: "",
      ordem: perguntas.length + 1,
      obrigatoria: false,
      sub_pergunta: false,
      tipo_pergunta: "texto_livre",
    };
    setPerguntas([...perguntas, newPergunta]);
  };

  const updatePergunta = (perguntaId: string, updates: Partial<Pergunta>) => {
    setPerguntas(
      perguntas.map((p) => (p.id === perguntaId ? { ...p, ...updates } : p))
    );
  };

  const removePergunta = (perguntaId: string) => {
    setPerguntas(perguntas.filter((p) => p.id !== perguntaId));
    const newOpcoes = { ...opcoes };
    delete newOpcoes[perguntaId];
    setOpcoes(newOpcoes);

    db.deletePergunta(perguntaId);
  };

  const addOpcao = (perguntaId: string) => {
    const perguntaOpcoes = opcoes[perguntaId] || [];
    const newOpcao: OpcoesRespostas = {
      id: `opcao_${Date.now()}`,
      id_pergunta: perguntaId,
      resposta: "",
      ordem: perguntaOpcoes.length + 1,
      resposta_aberta: false,
    };
    setOpcoes({
      ...opcoes,
      [perguntaId]: [...perguntaOpcoes, newOpcao],
    });
  };

  const updateOpcao = (
    perguntaId: string,
    opcaoId: string,
    updates: Partial<OpcoesRespostas>
  ) => {
    const perguntaOpcoes = opcoes[perguntaId] || [];
    setOpcoes({
      ...opcoes,
      [perguntaId]: perguntaOpcoes.map((o) =>
        o.id === opcaoId ? { ...o, ...updates } : o
      ),
    });
  };

  const removeOpcao = (perguntaId: string, opcaoId: string) => {
    const perguntaOpcoes = opcoes[perguntaId] || [];
    setOpcoes({
      ...opcoes,
      [perguntaId]: perguntaOpcoes.filter((o) => o.id !== opcaoId),
    });

    db.deleteOpcaoResposta(opcaoId);
  };

  const saveFormulario = () => {
    if (!formulario) return;

    if (!formulario.titulo.trim()) {
      alert("Por favor, adicione um título ao formulário");
      return;
    }

    if (perguntas.length === 0) {
      alert("Por favor, adicione pelo menos uma pergunta");
      return;
    }

    for (const pergunta of perguntas) {
      if (!pergunta.titulo.trim()) {
        alert(
          `Por favor, adicione um título para a pergunta ${pergunta.codigo}`
        );
        return;
      }

      if (
        ["multipla_escolha", "unica_escolha"].includes(pergunta.tipo_pergunta)
      ) {
        const perguntaOpcoes = opcoes[pergunta.id] || [];
        if (perguntaOpcoes.length === 0) {
          alert(
            `Por favor, adicione opções para a pergunta ${pergunta.codigo}`
          );
          return;
        }
      }
    }

    db.saveFormulario(formulario);

    perguntas.forEach((pergunta) => {
      db.savePergunta(pergunta);

      const perguntaOpcoes = opcoes[pergunta.id] || [];
      perguntaOpcoes.forEach((opcao) => {
        db.saveOpcaoResposta(opcao);
      });
    });

    router.push("/");
  };

  const tiposPergunta: { value: TipoPergunta; label: string }[] = [
    { value: "texto_livre", label: "Texto Livre" },
    { value: "Sim_Não", label: "Sim/Não" },
    { value: "unica_escolha", label: "Única Escolha" },
    { value: "multipla_escolha", label: "Múltipla Escolha" },
    { value: "Inteiro", label: "Número Inteiro" },
    { value: "Numero_com_duas_casas_decimais", label: "Número Decimal" },
  ];

  if (!formulario) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Card>
          <CardContent className="pt-6">
            <p>Formulário não encontrado</p>
            <Link href="/">
              <Button className="mt-4">Voltar</Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8">
        <div className="flex items-center gap-4 mb-8">
          <Link href="/">
            <Button variant="outline" size="sm">
              <ArrowLeft className="h-4 w-4" />
            </Button>
          </Link>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              Editar Formulário
            </h1>
            <p className="text-gray-600 mt-2">
              Modifique o formulário seguindo a estrutura do banco
            </p>
          </div>
        </div>

        <div className="max-w-4xl mx-auto space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Informações do Formulário</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="titulo">Título</Label>
                <Input
                  id="titulo"
                  value={formulario.titulo}
                  onChange={(e) =>
                    setFormulario((prev) =>
                      prev ? { ...prev, titulo: e.target.value } : null
                    )
                  }
                  placeholder="Digite o título do formulário"
                />
              </div>
              <div>
                <Label htmlFor="descricao">Descrição</Label>
                <Textarea
                  id="descricao"
                  value={formulario.descricao}
                  onChange={(e) =>
                    setFormulario((prev) =>
                      prev ? { ...prev, descricao: e.target.value } : null
                    )
                  }
                  placeholder="Descreva o objetivo do formulário"
                />
              </div>
              <div>
                <Label htmlFor="ordem">Ordem</Label>
                <Input
                  id="ordem"
                  type="number"
                  value={formulario.ordem}
                  onChange={(e) =>
                    setFormulario((prev) =>
                      prev
                        ? {
                            ...prev,
                            ordem: Number.parseInt(e.target.value) || 1,
                          }
                        : null
                    )
                  }
                  min="1"
                />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div className="flex justify-between items-center">
                <CardTitle>Perguntas</CardTitle>
                <Button onClick={addPergunta} size="sm">
                  <Plus className="h-4 w-4 mr-2" />
                  Adicionar Pergunta
                </Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              {perguntas.map((pergunta, index) => (
                <PerguntaEditor
                  key={pergunta.id}
                  pergunta={pergunta}
                  index={index}
                  opcoes={opcoes[pergunta.id] || []}
                  tiposPergunta={tiposPergunta}
                  onUpdatePergunta={(updates) =>
                    updatePergunta(pergunta.id, updates)
                  }
                  onRemovePergunta={() => removePergunta(pergunta.id)}
                  onAddOpcao={() => addOpcao(pergunta.id)}
                  onUpdateOpcao={(opcaoId, updates) =>
                    updateOpcao(pergunta.id, opcaoId, updates)
                  }
                  onRemoveOpcao={(opcaoId) => removeOpcao(pergunta.id, opcaoId)}
                />
              ))}
              {perguntas.length === 0 && (
                <div className="text-center py-8 text-gray-500">
                  Nenhuma pergunta adicionada. Clique em "Adicionar Pergunta"
                  para começar.
                </div>
              )}
            </CardContent>
          </Card>

          <div className="flex justify-end gap-4">
            <Link href="/">
              <Button variant="outline">Cancelar</Button>
            </Link>
            <Button onClick={saveFormulario}>
              <Save className="h-4 w-4 mr-2" />
              Salvar Alterações
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
