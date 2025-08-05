
import { Button } from "@/global/components/ui/button";
import { Input } from "@/global/components/ui/input";
import { Label } from "@/global/components/ui/label";
import { Textarea } from "@/global/components/ui/textarea";
import {
  Card,
  CardContent,

} from "@/global/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/global/components/ui/select";
import { Plus, Trash2 } from "lucide-react";

import type {
  Pergunta,
  OpcoesRespostas,
  TipoPergunta,
} from "@/global/types/database";



interface PerguntaEditorProps {
  pergunta: Pergunta;
  index: number;
  opcoes: OpcoesRespostas[];
  tiposPergunta: { value: TipoPergunta; label: string }[];
  onUpdatePergunta: (updates: Partial<Pergunta>) => void;
  onRemovePergunta: () => void;
  onAddOpcao: () => void;
  onUpdateOpcao: (opcaoId: string, updates: Partial<OpcoesRespostas>) => void;
  onRemoveOpcao: (opcaoId: string) => void;
}

export default function PerguntaEditor({
  pergunta,
  index,
  opcoes,
  tiposPergunta,
  onUpdatePergunta,
  onRemovePergunta,
  onAddOpcao,
  onUpdateOpcao,
  onRemoveOpcao,
}: PerguntaEditorProps) {
  const needsOpcoes = ["multipla_escolha", "unica_escolha"].includes(
    pergunta.tipo_pergunta
  );

  return (
    <Card>
      <CardContent className="pt-6">
        <div className="flex justify-between items-start mb-4">
          <h4 className="font-semibold">
            Pergunta {index + 1} - {pergunta.codigo}
          </h4>
          <Button variant="destructive" size="sm" onClick={onRemovePergunta}>
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
          <div>
            <Label>Título da Pergunta</Label>
            <Input
              value={pergunta.titulo}
              onChange={(e) => onUpdatePergunta({ titulo: e.target.value })}
              placeholder="Digite a pergunta"
            />
          </div>
          <div>
            <Label>Código</Label>
            <Input
              value={pergunta.codigo}
              onChange={(e) => onUpdatePergunta({ codigo: e.target.value })}
              placeholder="Ex: P1, P2..."
            />
          </div>
        </div>

        <div className="mb-4">
          <Label>Orientação de Resposta</Label>
          <Textarea
            value={pergunta.orientacao_resposta}
            onChange={(e) =>
              onUpdatePergunta({ orientacao_resposta: e.target.value })
            }
            placeholder="Instruções para responder a pergunta"
            rows={2}
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
          <div>
            <Label>Tipo de Pergunta</Label>
            <Select
              value={pergunta.tipo_pergunta}
              onValueChange={(value: TipoPergunta) =>
                onUpdatePergunta({ tipo_pergunta: value })
              }
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {tiposPergunta.map((tipo) => (
                  <SelectItem key={tipo.value} value={tipo.value}>
                    {tipo.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label>Ordem</Label>
            <Input
              type="number"
              value={pergunta.ordem}
              onChange={(e) =>
                onUpdatePergunta({
                  ordem: Number.parseInt(e.target.value) || 1,
                })
              }
              min="1"
            />
          </div>
          <div className="flex items-center space-x-4 pt-6">
            <div className="flex items-center space-x-2">
              <input
                type="checkbox"
                id={`obrigatoria-${pergunta.id}`}
                checked={pergunta.obrigatoria}
                onChange={(e) =>
                  onUpdatePergunta({ obrigatoria: e.target.checked })
                }
              />
              <Label htmlFor={`obrigatoria-${pergunta.id}`}>Obrigatória</Label>
            </div>
            <div className="flex items-center space-x-2">
              <input
                type="checkbox"
                id={`sub-pergunta-${pergunta.id}`}
                checked={pergunta.sub_pergunta}
                onChange={(e) =>
                  onUpdatePergunta({ sub_pergunta: e.target.checked })
                }
              />
              <Label htmlFor={`sub-pergunta-${pergunta.id}`}>
                Sub-pergunta
              </Label>
            </div>
          </div>
        </div>

        {needsOpcoes && (
          <div>
            <div className="flex justify-between items-center mb-2">
              <Label>Opções de Resposta</Label>
              <Button variant="outline" size="sm" onClick={onAddOpcao}>
                <Plus className="h-4 w-4 mr-2" />
                Adicionar Opção
              </Button>
            </div>
            <div className="space-y-2">
              {opcoes.map((opcao, opcaoIndex) => (
                <div key={opcao.id} className="flex gap-2 items-center">
                  <Input
                    value={opcao.resposta}
                    onChange={(e) =>
                      onUpdateOpcao(opcao.id, { resposta: e.target.value })
                    }
                    placeholder={`Opção ${opcaoIndex + 1}`}
                  />
                  <Input
                    type="number"
                    value={opcao.ordem}
                    onChange={(e) =>
                      onUpdateOpcao(opcao.id, {
                        ordem: Number.parseInt(e.target.value) || 1,
                      })
                    }
                    className="w-20"
                    min="1"
                  />
                  <div className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      id={`resposta-aberta-${opcao.id}`}
                      checked={opcao.resposta_aberta}
                      onChange={(e) =>
                        onUpdateOpcao(opcao.id, {
                          resposta_aberta: e.target.checked,
                        })
                      }
                    />
                    <Label
                      htmlFor={`resposta-aberta-${opcao.id}`}
                      className="text-sm"
                    >
                      Aberta
                    </Label>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => onRemoveOpcao(opcao.id)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
