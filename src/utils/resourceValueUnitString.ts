import ResourceValue from "../interfaces/ResourceValue.ts";
import Resource from "../interfaces/Resource.ts";
import formatNumber from "./formatNumber.ts";
import displayValue from "./displayValue.ts";

export default function resourceValueUnitString(
    resourceValue: ResourceValue,
    resource: Resource | undefined
) {
    return (
        formatNumber(displayValue(resourceValue.value, resource)) +
        (resource?.display_unit === null || resource?.display_unit === undefined
            ? ""
            : " " + resource?.display_unit)
    );
}
