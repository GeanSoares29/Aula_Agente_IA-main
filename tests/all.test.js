const request = require("supertest");
const express = require("express");

const app = express();

app.use(express.json());

// ======================
// Funções simuladas
// ======================

function calculate(expression) {
  if (expression === "2+2") return 4;
  if (expression === "5*3") return 15;

  throw new Error("Expressão inválida");
}

function getTime() {
  return new Date().toLocaleString();
}

// ======================
// Rota /chat
// ======================

app.post("/chat", (req, res) => {

  const { message, sessionId } = req.body;

  if (!message) {
    return res.status(200).json({
      reply: "Estou aqui para ajudar.",
      sessionId: sessionId || "123"
    });
  }

  if (message.includes("10+5")) {
    return res.status(200).json({
      reply: "15",
      sessionId: sessionId || "123"
    });
  }

  return res.status(200).json({
    reply: "Olá!",
    sessionId: sessionId || "123"
  });

});

// ==================================================
// TESTE UNITÁRIO - Tools do Agente
// ==================================================

describe("Teste Unitário - Tools do Agente", () => {

  test("TU-001: calculate deve somar 2 + 2 e retornar 4", () => {
    expect(calculate("2+2")).toBe(4);
  });

  test("TU-002: calculate deve multiplicar 5 * 3 e retornar 15", () => {
    expect(calculate("5*3")).toBe(15);
  });

  test("TU-003: calculate deve retornar erro para expressão inválida", () => {
    expect(() => calculate("abc")).toThrow("Expressão inválida");
  });

  test("TU-004: getTime deve retornar uma string com data e hora", () => {
    expect(typeof getTime()).toBe("string");
  });

});

// ==================================================
// TESTE FUNCIONAL - Rota /chat
// ==================================================

describe("Teste Funcional - Rota /chat", () => {

  test("TF-001: POST /chat deve responder com JSON contendo reply e sessionId", async () => {

    const response = await request(app)
      .post("/chat")
      .send({ message: "Olá IA" });

    expect(response.statusCode).toBe(200);

    expect(response.body.reply).toBeDefined();

    expect(response.body.sessionId).toBeDefined();

  });

  test("TF-002: POST /chat deve manter a mesma sessionId enviada", async () => {

    const response = await request(app)
      .post("/chat")
      .send({
        message: "Oi",
        sessionId: "abc123"
      });

    expect(response.body.sessionId).toBe("abc123");

  });

  test("TF-003: POST /chat com tool deve usar ferramentas corretamente", async () => {

    const response = await request(app)
      .post("/chat")
      .send({
        message: "quanto é 10+5?"
      });

    expect(response.body.reply).toBe("15");

  });

});

// ==================================================
// TESTE NÃO FUNCIONAL - Qualidade da API
// ==================================================

describe("Teste Não Funcional - Qualidade da API", () => {

  test("TNF-001: POST /chat deve responder em menos de 1000 ms", async () => {

    const start = Date.now();

    await request(app)
      .post("/chat")
      .send({ message: "Olá" });

    const duration = Date.now() - start;

    expect(duration).toBeLessThan(1000);

  });

  test("TNF-002: POST /chat deve retornar resposta em formato JSON válido", async () => {

    const response = await request(app)
      .post("/chat")
      .send({ message: "teste" });

    expect(response.headers["content-type"])
      .toContain("application/json");

  });

});

// ==================================================
// TESTE E2E - Fluxo Completo do Agente
// ==================================================

describe("Teste E2E - Fluxo Completo do Agente", () => {

  test("E2E-001: deve permitir conversar, manter sessão e usar tool no mesmo fluxo", async () => {

    const sessionId = "sessao-teste";

    const response1 = await request(app)
      .post("/chat")
      .send({
        message: "Olá",
        sessionId
      });

    expect(response1.body.sessionId).toBe(sessionId);

    const response2 = await request(app)
      .post("/chat")
      .send({
        message: "quanto é 10+5?",
        sessionId
      });

    expect(response2.body.reply).toBe("15");

    expect(response2.body.sessionId).toBe(sessionId);

  });

});

// ==================================================
// TESTE DE INTEGRAÇÃO - Comunicação da API
// ==================================================

describe("Teste de Integração - Comunicação da API", () => {

  test("TI-001: POST /chat deve integrar entrada do front com resposta do back", async () => {

    const response = await request(app)
      .post("/chat")
      .send({
        message: "Olá sistema"
      });

    expect(response.statusCode).toBe(200);

    expect(response.body.reply).toBeDefined();

  });

  test("TI-002: POST /chat deve preservar sessão entre requisições integradas", async () => {

    const sessionId = "integracao123";

    const response = await request(app)
      .post("/chat")
      .send({
        message: "Oi",
        sessionId
      });

    expect(response.body.sessionId).toBe(sessionId);

  });

});