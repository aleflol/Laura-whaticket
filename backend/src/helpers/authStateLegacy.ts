import {
  BufferJSON,
  // LegacyAuthenticationCreds,
  // newLegacyAuthCreds
} from "baileys";
import Whatsapp from "../models/Whatsapp";

export const authStateLegacy = async (whatsapp: Whatsapp) => {
  // Legacy authentication não suportado na nova versão do Baileys
  throw new Error("Legacy authentication not supported in new Baileys version");
};

export default authStateLegacy;
