import React from "react";

export default function renderGenericFields<T>(
    label: string,
    fields: T[],
    renderField: (field: T) => React.ReactNode,
    getKey?: (field: T, index: number) => React.Key
): React.ReactElement | null {
    if (fields.length === 0) {
        return null;
    }

    const [firstField, ...remainingFields] = fields;

    return (
        <>
            <tr>
                <td>{label}:&nbsp;&nbsp;</td>
                <td>{renderField(firstField)}</td>
            </tr>
            {remainingFields.length > 0 ? (
                <tr>
                    <td></td>
                    <td>
                        {remainingFields.map((field, index) => (
                            <React.Fragment
                                key={getKey?.(field, index) ?? index}
                            >
                                {index > 0 ? <br /> : null}
                                {renderField(field)}
                            </React.Fragment>
                        ))}
                    </td>
                </tr>
            ) : null}
        </>
    );
}
