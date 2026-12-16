export class NotificationService {
  async send(to: string, subject: string, body: string): Promise<void> {
    try {
      console.log("\n========== EMAIL (simulé) ==========");
      console.log(`À : ${to}`);
      console.log(`Objet : ${subject}`);
      console.log(body);
      console.log("=====================================\n");
    } catch (error) {
      // US12 : un échec d'envoi est journalisé sans bloquer le reste
      console.error("Échec d'envoi (simulé, journalisé) :", error);
    }
  }

  async notifyDevisReady(to: string, reparationId: string): Promise<void> {
    await this.send(
      to,
      "Un devis vous attend — Rustine",
      `Un devis a été établi pour votre réparation (réf. ${reparationId}). Connectez-vous pour le consulter et l'accepter ou le refuser.`,
    );
  }

  async notifyBikeReady(to: string, reparationId: string): Promise<void> {
    await this.send(
      to,
      "Votre vélo est prêt — Rustine",
      `Votre vélo est prêt à être récupéré (réf. ${reparationId}). Horaires de l'atelier : du lundi au vendredi, 9h-18h.`,
    );
  }
}
