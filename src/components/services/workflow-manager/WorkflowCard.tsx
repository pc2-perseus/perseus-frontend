import React from "react";
import Workflow from "../../../interfaces/Workflow.ts";
import {
    Box,
    Button,
    Card,
    CardContent,
    Divider,
    Stack,
    Tooltip,
    Typography,
} from "@mui/material";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import WorkflowTag from "./WorkflowTag.tsx";
import WorkflowCondition from "../../../interfaces/WorkflowCondition.ts";
import { WorkflowTrigger } from "../../../interfaces/WorkflowTrigger.ts";
import { cronExpressionToHumanReadable } from "../../../utils/cronExpressionToHumanReadable.ts";
import { WorkflowAction } from "../../../interfaces/WorkflowAction.ts";
import { CodeBlock } from "../../CodeBlock.tsx";
import personFullName from "../../../utils/personFullName.ts";
import { useNavigate } from "react-router-dom";
import Person from "../../../interfaces/Person.ts";
import timeLeftUntil from "../../../utils/timeLeftUntil.ts";

export default function WorkflowCard({
    workflow,
    handleDelete,
    handleEdit,
}: {
    workflow: Workflow;
    handleDelete: () => void;
    handleEdit: () => void;
}): React.ReactElement {
    const navigate = useNavigate();

    function formatTrigger(trigger: WorkflowTrigger): string {
        if ("cron_schedule_expression" in trigger) {
            return cronExpressionToHumanReadable(
                trigger.cron_schedule_expression as string
            );
        }
        if ("event" in trigger) {
            return `On event ${trigger.event as string}`;
        }
        return "";
    }

    function formatConditions(
        conditions: WorkflowCondition[]
    ): React.ReactElement {
        return (
            <>
                {conditions.map(
                    (condition: WorkflowCondition, index: number) => {
                        return (
                            <>
                                <CodeBlock
                                    code={condition.expression}
                                    language="python"
                                />
                                {index < conditions.length - 1 && (
                                    <CodeBlock
                                        code={condition.logical_operation}
                                        language="python"
                                    />
                                )}
                            </>
                        );
                    }
                )}
            </>
        );
    }

    function formatAction(action: WorkflowAction): React.ReactElement {
        if ("event_name" in action) {
            return (
                <Box>
                    Trigger event <i>{action.event_name}</i> with{" "}
                    {action.payload === null ? (
                        "no payload"
                    ) : (
                        <>
                            following payload:{" "}
                            <pre>{JSON.stringify(action.payload, null, 2)}</pre>
                        </>
                    )}
                </Box>
            );
        }
        if ("recipient" in action) {
            return (
                <Box>
                    Send email with following data:
                    <table>
                        <tbody>
                            <tr>
                                <td>Recipient:&nbsp;</td>
                                <td>
                                    {typeof action.recipient === "object" ? (
                                        <Typography
                                            onClick={() =>
                                                navigate(
                                                    `/PersonSearch/${(action.recipient as Person)._id}`
                                                )
                                            }
                                            sx={{
                                                color: "primary.main",
                                                cursor: "pointer",
                                            }}
                                        >
                                            {personFullName(action.recipient)}
                                        </Typography>
                                    ) : (
                                        action.recipient
                                    )}
                                </td>
                            </tr>
                            <tr>
                                <td>Subject:&nbsp;</td>
                                <td>{action.subject}</td>
                            </tr>
                            {action.cta_button_text !== null && (
                                <tr>
                                    <td>CTA button text:&nbsp;</td>
                                    <td>{action.cta_button_text}</td>
                                </tr>
                            )}
                            {action.cta_button_url !== null && (
                                <tr>
                                    <td>CTA button url:&nbsp;</td>
                                    <td>{action.cta_button_url}</td>
                                </tr>
                            )}
                            <tr>
                                <td>Content:&nbsp;</td>
                                <td>{action.content}</td>
                            </tr>
                        </tbody>
                    </table>
                </Box>
            );
        }
        return <></>;
    }

    return (
        <Card>
            <Box
                sx={{
                    display: "flex",
                    justifyContent: "space-between",
                    pl: 2,
                    pr: 1,
                    py: 1,
                }}
            >
                <Stack
                    direction="row"
                    spacing={1}
                    sx={{ alignItems: "center" }}
                >
                    <Typography variant="h5">{workflow.name}</Typography>
                    {workflow.tags.map((tag: string) => (
                        <WorkflowTag tag={tag} key={tag} />
                    ))}
                </Stack>
                <Stack direction="row" spacing={2}>
                    <Tooltip title="Edit workflow" placement="top">
                        <Button
                            sx={{
                                minWidth: "2.25em",
                                maxWidth: "2.25em",
                            }}
                            onClick={handleEdit}
                        >
                            <EditIcon />
                        </Button>
                    </Tooltip>
                    <Tooltip title="Delete workflow" placement="top">
                        <Button
                            sx={{
                                minWidth: "2.25em",
                                maxWidth: "2.25em",
                            }}
                            color="error"
                            onClick={handleDelete}
                        >
                            <DeleteIcon />
                        </Button>
                    </Tooltip>
                </Stack>
            </Box>
            <CardContent>
                <Stack spacing={2}>
                    <Box>{workflow.description}</Box>
                    <Box
                        sx={{
                            border: "1px solid",
                            borderColor: "divider",
                            borderRadius: 1,
                            p: 1.5,
                        }}
                    >
                        <Typography variant="subtitle2" gutterBottom>
                            Triggers
                        </Typography>
                        <Stack spacing={1}>
                            {workflow.triggers.map(
                                (trigger: WorkflowTrigger, index: number) => (
                                    <React.Fragment key={index}>
                                        {formatTrigger(trigger)}
                                        {index <
                                            workflow.triggers.length - 1 && (
                                            <Divider />
                                        )}
                                    </React.Fragment>
                                )
                            )}
                        </Stack>
                    </Box>
                    <Box
                        sx={{
                            border: "1px solid",
                            borderColor: "divider",
                            borderRadius: 1,
                            p: 1.5,
                        }}
                    >
                        <Typography variant="subtitle2" gutterBottom>
                            Conditions
                        </Typography>
                        {workflow.conditions === null ? (
                            <i>no conditions set</i>
                        ) : (
                            <Stack spacing={1}>
                                {formatConditions(workflow.conditions)}
                            </Stack>
                        )}
                    </Box>
                    <Box
                        sx={{
                            border: "1px solid",
                            borderColor: "divider",
                            borderRadius: 1,
                            p: 1.5,
                        }}
                    >
                        <Typography variant="subtitle2" gutterBottom>
                            Actions
                        </Typography>
                        {workflow.actions === null ? (
                            <i>no actions set</i>
                        ) : (
                            <Stack spacing={1}>
                                {workflow.actions.map(
                                    (action: WorkflowAction, index: number) => (
                                        <React.Fragment key={index}>
                                            {formatAction(action)}
                                            {workflow.actions !== null &&
                                                index <
                                                    workflow.actions.length -
                                                        1 && <Divider />}
                                        </React.Fragment>
                                    )
                                )}
                            </Stack>
                        )}
                    </Box>
                    <Box>
                        Cooldown:{" "}
                        {timeLeftUntil(
                            new Date(Date.now() + workflow.cooldown * 1000),
                            true
                        )}
                    </Box>
                    <Box>
                        Maximum number of repetitions: {workflow.repetitions}
                    </Box>
                </Stack>
            </CardContent>
        </Card>
    );
}
