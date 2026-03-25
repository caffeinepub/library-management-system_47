import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export type BookID = bigint;
export type MemberID = bigint;
export type Time = bigint;
export type LibrarianID = bigint;
export interface Librarian {
    name: string;
    librarianID: LibrarianID;
    contactDetails: string;
}
export type IssueID = bigint;
export interface Member {
    memberID: MemberID;
    name: string;
    email: string;
    phone: string;
    membershipDate: Time;
}
export interface Book {
    title: string;
    availableCopies: bigint;
    yearOfPublication: bigint;
    publisher: string;
    bookID: BookID;
    author: string;
    totalCopies: bigint;
}
export interface UserProfile {
    name: string;
    role: string;
    entityID: bigint;
}
export interface IssueRecord {
    issueDate: Time;
    memberID: MemberID;
    finePaid: boolean;
    dueDate: Time;
    bookID: BookID;
    librarianID: LibrarianID;
    issueID: IssueID;
    returnDate?: Time;
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    addBook(title: string, author: string, publisher: string, year: bigint, copies: bigint): Promise<BookID>;
    addLibrarian(name: string, contactDetails: string): Promise<LibrarianID>;
    addMember(name: string, email: string, phone: string): Promise<MemberID>;
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    calculateFine(issueID: IssueID): Promise<bigint>;
    deleteBook(bookID: BookID): Promise<void>;
    deleteLibrarian(librarianID: LibrarianID): Promise<void>;
    deleteMember(memberID: MemberID): Promise<void>;
    getAllBooks(): Promise<Array<Book>>;
    getAllIssueRecords(): Promise<Array<IssueRecord>>;
    getAllLibrarians(): Promise<Array<Librarian>>;
    getAllMembers(): Promise<Array<Member>>;
    getBooksByAuthor(author: string): Promise<Array<Book>>;
    getBooksByMember(memberID: MemberID): Promise<Array<IssueRecord>>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getCurrentlyIssuedBooks(): Promise<Array<IssueRecord>>;
    getIssueCountPerMember(): Promise<Array<[MemberID, bigint]>>;
    getMembersJoinedAfter(date: Time): Promise<Array<Member>>;
    getMembersWithNoIssues(): Promise<Array<Member>>;
    getMostIssuedBook(): Promise<[BookID, bigint] | null>;
    getOverdueBooks(): Promise<Array<IssueRecord>>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    isCallerAdmin(): Promise<boolean>;
    issueBook(bookID: BookID, memberID: MemberID, librarianID: LibrarianID, dueDate: Time): Promise<IssueID>;
    markFinePaid(issueID: IssueID): Promise<void>;
    returnBook(issueID: IssueID): Promise<void>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    updateBook(bookID: BookID, title: string, author: string, publisher: string, year: bigint, totalCopies: bigint): Promise<void>;
    updateLibrarian(librarianID: LibrarianID, name: string, contactDetails: string): Promise<void>;
    updateMember(memberID: MemberID, name: string, email: string, phone: string): Promise<void>;
}
