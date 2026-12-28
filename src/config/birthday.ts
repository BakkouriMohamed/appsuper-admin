/** Texte de l'offre d'anniversaire, envoyé en notification et affiché sur la carte web. */
export const birthdayMessage = (cafe: string, percent: number, firstName: string | null) => ({
  title: firstName ? `Joyeux anniversaire ${firstName} !` : "Joyeux anniversaire !",
  body: `Aujourd'hui, ${cafe} t'offre ${formatDiscount(percent)} sur une boisson. Montre ta carte au comptoir.`,
});

export const formatDiscount = (percent: number) => `-${percent}\u00a0%`;
