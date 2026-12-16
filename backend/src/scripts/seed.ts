import bcrypt from "bcryptjs";
import { JsonPrestationRepository } from "../repositories/json/JsonPrestationRepository.js";
import { JsonSettingsRepository } from "../repositories/json/JsonSettingsRepository.js";
import { JsonUserRepository } from "../repositories/json/JsonUserRepository.js";

async function seed() {
  const userRepository = new JsonUserRepository();
  const prestationRepository = new JsonPrestationRepository();
  const settingsRepository = new JsonSettingsRepository();

  const hash = await bcrypt.hash("motdepasse1234", 10);

  await userRepository.create({
    email: "responsable@rustine.fr",
    name: "Amina Sily",
    phone: "0600000001",
    password: hash,
    role: "responsable",
    active: true,
  });

  for (const [email, name] of [
    ["mecano1@rustine.fr", "Karim Haddad"],
    ["mecano2@rustine.fr", "Lucie Bernard"],
    ["mecano3@rustine.fr", "Yanis Picard"],
  ]) {
    await userRepository.create({
      email,
      name,
      phone: "0600000002",
      password: hash,
      role: "mecanicien",
      active: true,
    });
  }

  const prestations = [
    ["Révision complète", "Freins, pneus, chaîne, dérailleur", 60, 35],
    ["Réparation crevaison", "Démontage, rustine ou chambre neuve", 30, 10],
    ["Réglage des freins", "Centrage et réglage du freinage", 30, 12],
    ["Changement de chaîne", "Dépose et pose d'une chaîne neuve", 30, 15],
    ["Montage complet", "Assemblage d'un vélo neuf", 90, 45],
  ] as const;

  for (const [name, description, durationMinutes, price] of prestations) {
    await prestationRepository.create({
      name,
      description,
      durationMinutes,
      price,
      active: true,
    });
  }

  await settingsRepository.update({
    openHour: 9,
    closeHour: 18,
    activePostes: 3,
  });

  console.log(
    "Seed terminé : 1 responsable, 3 mécaniciens, 5 prestations, settings par défaut.",
  );
  console.log("Mot de passe pour tous les comptes de démo : motdepasse1234");
}

seed().catch((error) => {
  console.error(error);
  process.exit(1);
});
