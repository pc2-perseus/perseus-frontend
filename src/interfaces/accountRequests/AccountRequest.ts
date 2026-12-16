import AccountRequestStatus from "./AccountRequestStatus.ts";

export default interface AccountRequest {
    _id: string | null;
    person_oid: string;
    tos_confirmation: boolean;
    status: AccountRequestStatus;
}
