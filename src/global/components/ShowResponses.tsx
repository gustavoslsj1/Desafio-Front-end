"use client";

import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import { Button } from "@/global/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/global/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/global/components/ui/table";
import { ArrowLeft, Download } from "lucide-react";
import Link from "next/link";
import { db } from "@/lib/database";
import type {
  Formulario,
  Pergunta,
  OpcoesRespostas,
  RespostaUsuario,
} from "@/global/types/database";

export default function ResponsesPage() {
  const params = useParams();
  const [formulario, setFormulario] = useState<Formulario | null>(null);
  const [perguntas, setPerguntas] = useState<Pergunta[]>([]);
  const [opcoes, setOpcoes] = useState<Record<string, OpcoesRespostas[]>>({});
  const [respostas, setRespostas] = useState<RespostaUsuario[]>([]);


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

      const respostasForm = db.getRespostasByFormulario(formId);
      setRespostas(respostasForm);
    }

  }, [params.id]);

  const formatResposta = (pergunta: Pergunta, resposta: any): string => {
    if (!resposta) return "-";

    switch (pergunta.tipo_pergunta) {
      case "multipla_escolha":
        if (Array.isArray(resposta)) {
          const perguntaOpcoes = opcoes[pergunta.id] || [];
          return resposta
            .map((opcaoId) => {
              const opcao = perguntaOpcoes.find((o) => o.id === opcaoId);
              return opcao ? opcao.resposta : opcaoId;
            })
            .join(", ");
        }
        return String(resposta);

      case "unica_escolha":
        const perguntaOpcoes = opcoes[pergunta.id] || [];
        const opcao = perguntaOpcoes.find((o) => o.id === resposta);
        return opcao ? opcao.resposta : String(resposta);

      case "Sim_Não":
        return resposta === "sim" ? "Sim" : "Não";

      default:
        return String(resposta);
    }
  };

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
          <div className="flex-1">
            <h1 className="text-3xl font-bold text-gray-900">
              Respostas - {formulario.titulo}
            </h1>
            <p className="text-gray-600 mt-2">
              {respostas.length} respostas coletadas
            </p>
          </div>
        </div>

        {respostas.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-16">
              <h3 className="text-xl font-semibold text-gray-900 mb-2">
                Nenhuma resposta ainda
              </h3>
              <p className="text-gray-600 mb-6 text-center max-w-md">
                Compartilhe o link do formulário para começar a coletar
                respostas.
              </p>
              <Link href={`/form/${formulario.id}`}>
                <Button>Ver Formulário</Button>
              </Link>
            </CardContent>
          </Card>
        ) : (
          <Card>
            <CardHeader>
              <CardTitle>Respostas Coletadas</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Data</TableHead>
                      {perguntas.map((pergunta) => (
                        <TableHead key={pergunta.id}>
                          {pergunta.codigo} - {pergunta.titulo}
                        </TableHead>
                      ))}
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {respostas.map((resposta) => (
                      <TableRow key={resposta.id}>
                        <TableCell>
                          {new Date(resposta.data_submissao).toLocaleString()}
                        </TableCell>
                        {perguntas.map((pergunta) => (
                          <TableCell key={pergunta.id}>
                            {formatResposta(
                              pergunta,
                              resposta.respostas[pergunta.id]
                            )}
                          </TableCell>
                        ))}
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
