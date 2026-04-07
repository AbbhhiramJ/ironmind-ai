import { injuryModel } from "../models/injuryModel";
import { AppError } from "../utils/AppError";

export const injuryService = {
  async addInjury(
    userId: string,
    input: {
      bodyPart: string;
      injuryName: string;
      severity: "Mild" | "Moderate" | "Severe";
      notes: string;
    }
  ) {
    const affectedMuscles = await injuryModel.getBodyPartRule(input.bodyPart);

    return injuryModel.createInjury({
      userId,
      bodyPart: input.bodyPart,
      injuryName: input.injuryName,
      severity: input.severity,
      notes: input.notes,
      affectedMuscles
    });
  },

  async getInjurySummary(userId: string) {
    const injuries = await injuryModel.listInjuries(userId);
    const activeInjuries = injuries.filter((injury) => injury.status === "Active");

    return {
      rehabMode: activeInjuries.length > 0,
      activeCount: activeInjuries.length,
      injuries
    };
  },

  async recoverInjury(userId: string, injuryId: string) {
    const injury = await injuryModel.recoverInjury(userId, injuryId);

    if (!injury) {
      throw new AppError("Injury not found.", 404);
    }

    return injury;
  },

  async getActiveRestrictionMuscles(userId: string) {
    return injuryModel.getAffectedMuscles(userId);
  }
};

