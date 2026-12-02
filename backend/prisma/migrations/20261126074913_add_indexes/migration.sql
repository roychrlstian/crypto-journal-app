-- CreateIndex
CREATE INDEX "Portfolio_userId_idx" ON "Portfolio"("userId");

-- CreateIndex
CREATE INDEX "Trade_portfolioId_status_closedAt_idx" ON "Trade"("portfolioId", "status", "closedAt");

-- CreateIndex
CREATE INDEX "Trade_portfolioId_createdAt_idx" ON "Trade"("portfolioId", "createdAt");
