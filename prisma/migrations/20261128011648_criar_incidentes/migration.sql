-- CreateTable
CREATE TABLE "Incidente" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "titulo" TEXT NOT NULL,
    "descricao" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'ABERTO',
    "criadoEm" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "encerradoEm" DATETIME,
    "gestorId" INTEGER NOT NULL,
    CONSTRAINT "Incidente_gestorId_fkey" FOREIGN KEY ("gestorId") REFERENCES "Usuario" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_Chamado" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "tipo" TEXT NOT NULL,
    "localizacao" TEXT NOT NULL,
    "descricao" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'DISPONIVEL',
    "criadoEm" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "motivoEspera" TEXT,
    "observacaoFinal" TEXT,
    "defeitoNaoReproduzido" BOOLEAN NOT NULL DEFAULT false,
    "encerradoEm" DATETIME,
    "equipamentoId" INTEGER,
    "solicitanteId" INTEGER NOT NULL,
    "tecnicoId" INTEGER,
    "chamadoAnteriorId" INTEGER,
    "incidenteId" INTEGER,
    CONSTRAINT "Chamado_equipamentoId_fkey" FOREIGN KEY ("equipamentoId") REFERENCES "Equipamento" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "Chamado_solicitanteId_fkey" FOREIGN KEY ("solicitanteId") REFERENCES "Usuario" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "Chamado_tecnicoId_fkey" FOREIGN KEY ("tecnicoId") REFERENCES "Usuario" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "Chamado_chamadoAnteriorId_fkey" FOREIGN KEY ("chamadoAnteriorId") REFERENCES "Chamado" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "Chamado_incidenteId_fkey" FOREIGN KEY ("incidenteId") REFERENCES "Incidente" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);
INSERT INTO "new_Chamado" ("chamadoAnteriorId", "criadoEm", "defeitoNaoReproduzido", "descricao", "encerradoEm", "equipamentoId", "id", "localizacao", "motivoEspera", "observacaoFinal", "solicitanteId", "status", "tecnicoId", "tipo") SELECT "chamadoAnteriorId", "criadoEm", "defeitoNaoReproduzido", "descricao", "encerradoEm", "equipamentoId", "id", "localizacao", "motivoEspera", "observacaoFinal", "solicitanteId", "status", "tecnicoId", "tipo" FROM "Chamado";
DROP TABLE "Chamado";
ALTER TABLE "new_Chamado" RENAME TO "Chamado";
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
