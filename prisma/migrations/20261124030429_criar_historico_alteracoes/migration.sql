-- CreateTable
CREATE TABLE "AlteracaoChamado" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "tipo" TEXT NOT NULL,
    "estadoAnterior" TEXT,
    "estadoNovo" TEXT,
    "responsavelAnteriorId" INTEGER,
    "responsavelNovoId" INTEGER,
    "criadoEm" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "chamadoId" INTEGER NOT NULL,
    "autorId" INTEGER NOT NULL,
    CONSTRAINT "AlteracaoChamado_chamadoId_fkey" FOREIGN KEY ("chamadoId") REFERENCES "Chamado" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "AlteracaoChamado_autorId_fkey" FOREIGN KEY ("autorId") REFERENCES "Usuario" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);
