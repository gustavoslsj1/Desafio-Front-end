"use client";

import { useState, useEffect } from "react";
import { Button } from "@/global/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/global/components/ui/card";
import { Plus, FileText, Users, Edit, Trash2, Eye } from "lucide-react";
import Link from "next/link";
import { db } from "@/lib/database";
import type { Formulario } from "@/global/types/database";

export default function HomePage() {
  const [formularios, setFormularios] = useState<Formulario[]>([]);

  useEffect(() => {
    loadFormularios();
  }, []);

  const loadFormularios = () => {
    const forms = db.getFormularios();
    setFormularios(forms);
  };

  const deleteFormulario = (id: string) => {
    if (confirm("Tem certeza que deseja excluir este formulário?")) {
      db.deleteFormulario(id);
      loadFormularios();
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              Criador de Formulários Dinâmicos
            </h1>
            <p className="text-gray-600 mt-2">
              Crie e gerencie formulários com lógica condicional
            </p>
          </div>
          <Link href="/creat">
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Novo Formulário
            </Button>
          </Link>
        </div>

        {formularios.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-16">
              <FileText className="h-16 w-16 text-gray-400 mb-4" />
              <h3 className="text-xl font-semibold text-gray-900 mb-2">
                Nenhum formulário criado
              </h3>
              <p className="text-gray-600 mb-6 text-center max-w-md">
                Comece criando seu primeiro formulário dinâmico com perguntas
                condicionais e tipos variados.
              </p>
              <Link href="/creat">
                <Button>
                  <Plus className="h-4 w-4 mr-2" />
                  Criar Primeiro Formulário
                </Button>
              </Link>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {formularios.map((formulario) => (
              <Card
                key={formulario.id}
                className="hover:shadow-lg transition-shadow"
              >
                <CardHeader>
                  <CardTitle className="flex items-center justify-between">
                    <span className="truncate">{formulario.titulo}</span>
                    <span className="text-sm font-normal text-gray-500">
                      #{formulario.ordem}
                    </span>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-gray-600 mb-4 line-clamp-2">
                    {formulario.descricao}
                  </p>

                  <div className="flex items-center gap-4 mb-4 text-sm text-gray-500">
                    <div className="flex items-center gap-1">
                      <Users className="h-4 w-4" />
                      <span>
                        {db.getResponseCount(formulario.id)} respostas
                      </span>
                    </div>
                    <div className="flex items-center gap-1">
                      <FileText className="h-4 w-4" />
                      <span>
                        {db.getPerguntasByFormulario(formulario.id).length}{" "}
                        perguntas
                      </span>
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <Link href={`/form/${formulario.id}`} className="flex-1">
                      <Button
                        variant="outline"
                        size="sm"
                        className="w-full bg-transparent"
                      >
                        Responder
                      </Button>
                    </Link>
                    <Link href={`/edit/${formulario.id}`}>
                      <Button variant="outline" size="sm">
                        <Edit className="h-4 w-4" />
                      </Button>
                    </Link>
                    <Link href={`/responses/${formulario.id}`}>
                      <Button variant="outline" size="sm">
                        <Users className="h-4 w-4" />
                      </Button>
                    </Link>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => deleteFormulario(formulario.id)}
                      className="text-red-600 hover:text-red-700"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
