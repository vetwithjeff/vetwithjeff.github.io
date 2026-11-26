import { describe, expect, it } from "vitest";
import { findBanned } from "../helpers/banned";

describe("findBanned", () => {
  it("pega farmaco e doses, sem diferenciar maiusculas", () => {
    expect(findBanned("Bomba Propofol 1% dogs")).toEqual(["propofol"]);
    expect(findBanned("2 MG/KG e 5 µg/kg e 3 ug/kg e 10 mg/mL")).toEqual(["mg/kg", "µg/kg", "ug/kg", "mg/ml"]);
  });
  it("aceita a unidade do visor (µg/mL) e texto limpo", () => {
    expect(findBanned("concentração-alvo (µg/mL). TIVA e TCI")).toEqual([]);
  });
});
