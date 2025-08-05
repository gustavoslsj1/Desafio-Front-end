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
import { RadioGroup, RadioGroupItem } from "@/global/components/ui/radio-group";
import { Checkbox } from "@/global/components/ui/checkbox";
import { ArrowLeft, Send } from "lucide-react";
import Link from "next/link";
import { db } from "@/lib/database";
import type {
  Formulario,
  Pergunta,
  OpcoesRespostas,
  RespostaUsuario,
} from "@/global/types/database";

export default function FormPage() {
  const params = useParams();
  const router = useRouter();
  const [formulario, setFormulario] = useState<Formulario | null>(null);
  const [perguntas, setPerguntas] = useState<Pergunta[]>([]);
  const [opcoes, setOpcoes] = useState<Record<string, OpcoesRespostas[]>>({});
  const [respostas, setRespostas] = useState<Record<string, any>>({});
  const [respostasAbertas, setRespostasAbertas] = useState<
    Record<string, string>
  >({});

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

  const handleInputChange = (perguntaId: string, value: any) => {
    setRespostas((prev) => ({
      ...prev,
      [perguntaId]: value,
    }));
  };

  const handleRespostaAbertaChange = (opcaoId: string, value: string) => {
    setRespostasAbertas((prev) => ({
      ...prev,
      [opcaoId]: value,
    }));
  };

  const handleCheckboxChange = (
    perguntaId: string,
    opcaoId: string,
    checked: boolean
  ) => {
    const currentValues = respostas[perguntaId] || [];
    let newValues: string[];

    if (checked) {
      newValues = [...currentValues, opcaoId];
    } else {
      newValues = currentValues.filter((id: string) => id !== opcaoId);
    }

    handleInputChange(perguntaId, newValues);
  };

  const validateForm = (): boolean => {
    for (const pergunta of perguntas) {
      if (pergunta.obrigatoria) {
        const resposta = respostas[pergunta.id];

        if (
          !resposta ||
          (Array.isArray(resposta) && resposta.length === 0) ||
          resposta === ""
        ) {
          alert(
            `Por favor, responda a pergunta obrigatória: ${pergunta.titulo}`
          );
          return false;
        }
      }
    }
    return true;
  };

  const submitForm = () => {
    if (!validateForm()) return;

    const respostaCompleta: RespostaUsuario = {
      id: `resposta_${Date.now()}`,
      id_formulario: formulario!.id,
      respostas: {
        ...respostas,
        respostas_abertas: respostasAbertas,
      },
      data_submissao: new Date().toISOString(),
    };

    db.saveResposta(respostaCompleta);
    alert("Formulário enviado com sucesso!");
    router.push("/");
  };

  const renderPergunta = (pergunta: Pergunta) => {
    const perguntaOpcoes = opcoes[pergunta.id] || [];

    switch (pergunta.tipo_pergunta) {
      case "texto_livre":
        return (
          <Textarea
            value={respostas[pergunta.id] || ""}
            onChange={(e) => handleInputChange(pergunta.id, e.target.value)}
            placeholder="Digite sua resposta..."
            rows={3}
          />
        );

      case "Inteiro":
        return (
          <Input
            type="number"
            value={respostas[pergunta.id] || ""}
            onKeyDown={(e) => {
              const allowedKeys = ["Backspace"];
              if (!/[0-9]/.test(e.key) && !allowedKeys.includes(e.key)) {
                e.preventDefault();
              }
            }}
            onChange={(e) => handleInputChange(pergunta.id, e.target.value)}
            placeholder="Digite um número inteiro"
          />
        );

      case "Numero_com_duas_casas_decimais":
        return (
          <Input
            type="number"
            step="0.01"
            value={respostas[pergunta.id] || ""}
            onKeyDown={(e) => {
              const allowedKeys = ["Backspace"];
              if (!/[0-9]/.test(e.key) && !allowedKeys.includes(e.key)) {
                e.preventDefault();
              }
            }}
            onChange={(e) => handleInputChange(pergunta.id, e.target.value)}
            placeholder="Digite um número decimal"
          />
        );

      case "Sim_Não":
        return (
          <RadioGroup
            value={respostas[pergunta.id] || ""}
            onValueChange={(value) => handleInputChange(pergunta.id, value)}
          >
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="sim" id={`${pergunta.id}-sim`} />
              <Label htmlFor={`${pergunta.id}-sim`}>Sim</Label>
            </div>
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="nao" id={`${pergunta.id}-nao`} />
              <Label htmlFor={`${pergunta.id}-nao`}>Não</Label>
            </div>
          </RadioGroup>
        );

      case "unica_escolha":
        return (
          <div className="space-y-3">
            <RadioGroup
              value={respostas[pergunta.id] || ""}
              onValueChange={(value) => handleInputChange(pergunta.id, value)}
            >
              {perguntaOpcoes.map((opcao) => (
                <div key={opcao.id} className="space-y-2">
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem
                      value={opcao.id}
                      id={`${pergunta.id}-${opcao.id}`}
                    />
                    <Label htmlFor={`${pergunta.id}-${opcao.id}`}>
                      {opcao.resposta}
                    </Label>
                  </div>
                  {opcao.resposta_aberta &&
                    respostas[pergunta.id] === opcao.id && (
                      <div className="ml-6">
                        <Input
                          value={respostasAbertas[opcao.id] || ""}
                          onChange={(e) =>
                            handleRespostaAbertaChange(opcao.id, e.target.value)
                          }
                          placeholder="Especifique sua resposta..."
                          className="mt-2"
                        />
                      </div>
                    )}
                </div>
              ))}
            </RadioGroup>
          </div>
        );

      case "multipla_escolha":
        return (
          <div className="space-y-3">
            {perguntaOpcoes.map((opcao) => {
              const isChecked = (respostas[pergunta.id] || []).includes(
                opcao.id
              );
              return (
                <div key={opcao.id} className="space-y-2">
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id={`${pergunta.id}-${opcao.id}`}
                      checked={isChecked}
                      onCheckedChange={(checked) =>
                        handleCheckboxChange(
                          pergunta.id,
                          opcao.id,
                          checked as boolean
                        )
                      }
                    />
                    <Label htmlFor={`${pergunta.id}-${opcao.id}`}>
                      {opcao.resposta}
                    </Label>
                  </div>
                  {opcao.resposta_aberta && isChecked && (
                    <div className="ml-6">
                      <Input
                        value={respostasAbertas[opcao.id] || ""}
                        onChange={(e) =>
                          handleRespostaAbertaChange(opcao.id, e.target.value)
                        }
                        placeholder="Especifique sua resposta..."
                        className="mt-2"
                      />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        );

      default:
        return (
          <Input
            value={respostas[pergunta.id] || ""}
            onChange={(e) => handleInputChange(pergunta.id, e.target.value)}
            placeholder="Digite sua resposta..."
          />
        );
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
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              {formulario.titulo}
            </h1>
            <p className="text-gray-600 mt-2">{formulario.descricao}</p>
          </div>
        </div>

        <div className="max-w-4xl mx-auto space-y-6">
          {perguntas.map((pergunta, index) => (
            <Card key={pergunta.id}>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <span className="text-sm bg-blue-100 text-blue-800 px-2 py-1 rounded">
                    {pergunta.codigo}
                  </span>
                  <span>{pergunta.titulo}</span>
                  {pergunta.obrigatoria && (
                    <span className="text-red-500">*</span>
                  )}
                  {pergunta.sub_pergunta && (
                    <span className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded">
                      Sub-pergunta
                    </span>
                  )}
                </CardTitle>
                {pergunta.orientacao_resposta && (
                  <p className="text-sm text-gray-600">
                    {pergunta.orientacao_resposta}
                  </p>
                )}
              </CardHeader>
              <CardContent>{renderPergunta(pergunta)}</CardContent>
            </Card>
          ))}

          <div className="flex justify-end">
            <Button onClick={submitForm} size="lg">
              <Send className="h-4 w-4 mr-2" />
              Enviar Formulário
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
