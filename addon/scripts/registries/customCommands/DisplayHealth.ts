import { system } from "@minecraft/server";
import { CommandPermissionLevel, CustomCommandParamType, Entity, CustomCommandStatus } from "@minecraft/server";
import { CustomCommandRegistration } from "../../lib/core/CustomCommandRegistration";
import { ScriptApi } from "../../main";
import { HealthDisplaySystem } from "../../display_player_and_mob_health/systems/HealthDisplaySystem";

export class DisplayHealthCommand extends CustomCommandRegistration {

    constructor() {
        super(
            {
                name: `${ScriptApi.NAMESPACE}:displayhealth`,
                description: "douarmc_display_player_and_mob_health.command.displayhealth.description",
                permissionLevel: CommandPermissionLevel.Any,
                mandatoryParameters: [
                    { name: "target", type: CustomCommandParamType.EntitySelector },
                    { name: "display", type: CustomCommandParamType.Boolean }
                ]
            },
            (origin, entities: Entity[], display: boolean) => {
                // On récupère le système via le ScriptApi.get
                let healthDisplaySystem: HealthDisplaySystem;
                try {
                    healthDisplaySystem = ScriptApi.get(HealthDisplaySystem);
                } catch (error) {
                    return {
                        status: CustomCommandStatus.Failure,
                        message: "douarmc_display_player_and_mob_health.command.displayhealth.failure.health_display_disabled"
                    };
                }

                system.runJob((function* () {
                    for (const entity of entities) {
                        healthDisplaySystem.setDisplay(entity, display);
                        yield;
                    }
                })());

                return {
                    status: CustomCommandStatus.Success,
                    message: "douarmc_display_player_and_mob_health.command.displayhealth.success"
                };
            }
        );
    }
}