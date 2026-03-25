import Map "mo:core/Map";
import Array "mo:core/Array";
import List "mo:core/List";
import Time "mo:core/Time";
import Runtime "mo:core/Runtime";
import Text "mo:core/Text";
import Int "mo:core/Int";
import Iter "mo:core/Iter";
import Nat "mo:core/Nat";
import Order "mo:core/Order";
import Principal "mo:core/Principal";
import MixinAuthorization "authorization/MixinAuthorization";
import AccessControl "authorization/access-control";

actor {
  // Types
  type BookID = Nat;
  type MemberID = Nat;
  type LibrarianID = Nat;
  type IssueID = Nat;

  public type Book = {
    bookID : BookID;
    title : Text;
    author : Text;
    publisher : Text;
    yearOfPublication : Nat;
    availableCopies : Nat;
    totalCopies : Nat;
  };

  public type Member = {
    memberID : MemberID;
    name : Text;
    email : Text;
    phone : Text;
    membershipDate : Time.Time;
  };

  public type Librarian = {
    librarianID : LibrarianID;
    name : Text;
    contactDetails : Text;
  };

  public type IssueRecord = {
    issueID : IssueID;
    bookID : BookID;
    memberID : MemberID;
    librarianID : LibrarianID;
    issueDate : Time.Time;
    dueDate : Time.Time;
    returnDate : ?Time.Time;
    finePaid : Bool;
  };

  public type UserProfile = {
    name : Text;
    role : Text; // "librarian" or "member"
    entityID : Nat; // memberID or librarianID
  };

  // State
  let books = Map.empty<BookID, Book>();
  let members = Map.empty<MemberID, Member>();
  let librarians = Map.empty<LibrarianID, Librarian>();
  let issues = Map.empty<IssueID, IssueRecord>();
  let userProfiles = Map.empty<Principal, UserProfile>();

  var nextBookID = 1;
  var nextMemberID = 1;
  var nextLibrarianID = 1;
  var nextIssueID = 1;

  // Authorization
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  // Comparison functions
  module Book {
    public func compareByTitle(a : Book, b : Book) : Order.Order {
      Text.compare(a.title, b.title);
    };

    public func compareByAuthor(a : Book, b : Book) : Order.Order {
      Text.compare(a.author, b.author);
    };
  };

  // User Profile Management
  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view profiles");
    };
    userProfiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    userProfiles.get(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles.add(caller, profile);
  };

  // Book Management
  public shared ({ caller }) func addBook(title : Text, author : Text, publisher : Text, year : Nat, copies : Nat) : async BookID {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only librarians can add books");
    };
    let bookID = nextBookID;
    let book : Book = {
      bookID;
      title;
      author;
      publisher;
      yearOfPublication = year;
      availableCopies = copies;
      totalCopies = copies;
    };
    books.add(bookID, book);
    nextBookID += 1;
    bookID;
  };

  public shared ({ caller }) func updateBook(bookID : BookID, title : Text, author : Text, publisher : Text, year : Nat, totalCopies : Nat) : async () {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only librarians can update books");
    };
    switch (books.get(bookID)) {
      case (null) { Runtime.trap("Book not found") };
      case (?book) {
        let availableDiff = if (totalCopies >= book.totalCopies) {
          totalCopies - book.totalCopies;
        } else {
          0;
        };
        let updatedBook : Book = {
          bookID;
          title;
          author;
          publisher;
          yearOfPublication = year;
          availableCopies = book.availableCopies + availableDiff;
          totalCopies;
        };
        books.add(bookID, updatedBook);
      };
    };
  };

  public shared ({ caller }) func deleteBook(bookID : BookID) : async () {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only librarians can delete books");
    };
    books.remove(bookID);
  };

  // Member Management
  public shared ({ caller }) func addMember(name : Text, email : Text, phone : Text) : async MemberID {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only librarians can add members");
    };
    let memberID = nextMemberID;
    let member : Member = {
      memberID;
      name;
      email;
      phone;
      membershipDate = Time.now();
    };
    members.add(memberID, member);
    nextMemberID += 1;
    memberID;
  };

  public shared ({ caller }) func updateMember(memberID : MemberID, name : Text, email : Text, phone : Text) : async () {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only librarians can update members");
    };
    switch (members.get(memberID)) {
      case (null) { Runtime.trap("Member not found") };
      case (?member) {
        let updatedMember : Member = {
          memberID;
          name;
          email;
          phone;
          membershipDate = member.membershipDate;
        };
        members.add(memberID, updatedMember);
      };
    };
  };

  public shared ({ caller }) func deleteMember(memberID : MemberID) : async () {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only librarians can delete members");
    };
    members.remove(memberID);
  };

  // Librarian Management
  public shared ({ caller }) func addLibrarian(name : Text, contactDetails : Text) : async LibrarianID {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only librarians can add librarians");
    };
    let librarianID = nextLibrarianID;
    let librarian : Librarian = {
      librarianID;
      name;
      contactDetails;
    };
    librarians.add(librarianID, librarian);
    nextLibrarianID += 1;
    librarianID;
  };

  public shared ({ caller }) func updateLibrarian(librarianID : LibrarianID, name : Text, contactDetails : Text) : async () {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only librarians can update librarians");
    };
    switch (librarians.get(librarianID)) {
      case (null) { Runtime.trap("Librarian not found") };
      case (?_) {
        let updatedLibrarian : Librarian = {
          librarianID;
          name;
          contactDetails;
        };
        librarians.add(librarianID, updatedLibrarian);
      };
    };
  };

  public shared ({ caller }) func deleteLibrarian(librarianID : LibrarianID) : async () {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only librarians can delete librarians");
    };
    librarians.remove(librarianID);
  };

  // Issue Records
  public shared ({ caller }) func issueBook(bookID : BookID, memberID : MemberID, librarianID : LibrarianID, dueDate : Time.Time) : async IssueID {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only librarians can issue books");
    };
    switch (books.get(bookID)) {
      case (null) { Runtime.trap("Book not found") };
      case (?book) {
        if (book.availableCopies == 0) {
          Runtime.trap("No available copies");
        };
        let issueID = nextIssueID;
        let record : IssueRecord = {
          issueID;
          bookID;
          memberID;
          librarianID;
          issueDate = Time.now();
          dueDate;
          returnDate = null;
          finePaid = false;
        };
        issues.add(issueID, record);
        let updatedBook : Book = {
          bookID = book.bookID;
          title = book.title;
          author = book.author;
          publisher = book.publisher;
          yearOfPublication = book.yearOfPublication;
          availableCopies = book.availableCopies - 1;
          totalCopies = book.totalCopies;
        };
        books.add(bookID, updatedBook);
        nextIssueID += 1;
        issueID;
      };
    };
  };

  public shared ({ caller }) func returnBook(issueID : IssueID) : async () {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only librarians can process book returns");
    };
    switch (issues.get(issueID)) {
      case (null) { Runtime.trap("Issue record not found") };
      case (?record) {
        if (record.returnDate != null) {
          Runtime.trap("Book already returned");
        };
        let updatedRecord : IssueRecord = {
          issueID = record.issueID;
          bookID = record.bookID;
          memberID = record.memberID;
          librarianID = record.librarianID;
          issueDate = record.issueDate;
          dueDate = record.dueDate;
          returnDate = ?Time.now();
          finePaid = record.finePaid;
        };
        issues.add(issueID, updatedRecord);
        switch (books.get(record.bookID)) {
          case (null) {};
          case (?book) {
            let updatedBook : Book = {
              bookID = book.bookID;
              title = book.title;
              author = book.author;
              publisher = book.publisher;
              yearOfPublication = book.yearOfPublication;
              availableCopies = book.availableCopies + 1;
              totalCopies = book.totalCopies;
            };
            books.add(record.bookID, updatedBook);
          };
        };
      };
    };
  };

  public shared ({ caller }) func markFinePaid(issueID : IssueID) : async () {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only librarians can mark fines as paid");
    };
    switch (issues.get(issueID)) {
      case (null) { Runtime.trap("Issue record not found") };
      case (?record) {
        let updatedRecord : IssueRecord = {
          issueID = record.issueID;
          bookID = record.bookID;
          memberID = record.memberID;
          librarianID = record.librarianID;
          issueDate = record.issueDate;
          dueDate = record.dueDate;
          returnDate = record.returnDate;
          finePaid = true;
        };
        issues.add(issueID, updatedRecord);
      };
    };
  };

  // Fine Calculation (Rs 5 per day overdue)
  public query ({ caller }) func calculateFine(issueID : IssueID) : async Nat {
    // Anyone can calculate fines (public information)
    switch (issues.get(issueID)) {
      case (null) { Runtime.trap("Issue record not found") };
      case (?record) {
        let endTime = switch (record.returnDate) {
          case (null) { Time.now() };
          case (?returnTime) { returnTime };
        };
        if (endTime <= record.dueDate) {
          return 0;
        };
        let overdueDays = (endTime - record.dueDate) / (24 * 60 * 60 * 1_000_000_000);
        Int.abs(overdueDays) * 5;
      };
    };
  };

  // Queries - Books (accessible to all including guests)
  public query ({ caller }) func getAllBooks() : async [Book] {
    books.values().toArray().sort(Book.compareByTitle);
  };

  public query ({ caller }) func getBooksByAuthor(author : Text) : async [Book] {
    books.values().toArray().filter(func(b) { b.author == author });
  };

  // Queries - Issue Records (require at least user permission)
  public query ({ caller }) func getCurrentlyIssuedBooks() : async [IssueRecord] {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only authenticated users can view issued books");
    };
    issues.values().toArray().filter(func(r) { r.returnDate == null });
  };

  public query ({ caller }) func getOverdueBooks() : async [IssueRecord] {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only authenticated users can view overdue books");
    };
    let now = Time.now();
    issues.values().toArray().filter(func(r) { r.returnDate == null and r.dueDate < now });
  };

  // Member-specific queries
  public query ({ caller }) func getBooksByMember(memberID : MemberID) : async [IssueRecord] {
    // Members can view their own records, admins can view all
    switch (userProfiles.get(caller)) {
      case (null) {
        if (not AccessControl.isAdmin(accessControlState, caller)) {
          Runtime.trap("Unauthorized: Only the member or librarians can view member records");
        };
      };
      case (?profile) {
        if (profile.role == "member" and profile.entityID != memberID and not AccessControl.isAdmin(accessControlState, caller)) {
          Runtime.trap("Unauthorized: Can only view your own records");
        };
      };
    };
    issues.values().toArray().filter(func(r) { r.memberID == memberID });
  };

  public query ({ caller }) func getIssueCountPerMember() : async [(MemberID, Nat)] {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only authenticated users can view issue statistics");
    };
    let counts = Map.empty<MemberID, Nat>();
    for (record in issues.values()) {
      let currentCount = switch (counts.get(record.memberID)) {
        case (null) { 0 };
        case (?count) { count };
      };
      counts.add(record.memberID, currentCount + 1);
    };
    counts.entries().toArray();
  };

  public query ({ caller }) func getMostIssuedBook() : async ?(BookID, Nat) {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only authenticated users can view book statistics");
    };
    let counts = Map.empty<BookID, Nat>();
    for (record in issues.values()) {
      let currentCount = switch (counts.get(record.bookID)) {
        case (null) { 0 };
        case (?count) { count };
      };
      counts.add(record.bookID, currentCount + 1);
    };
    var maxBookID : ?BookID = null;
    var maxCount : Nat = 0;
    for ((bookID, count) in counts.entries()) {
      if (count > maxCount) {
        maxCount := count;
        maxBookID := ?bookID;
      };
    };
    switch (maxBookID) {
      case (null) { null };
      case (?id) { ?(id, maxCount) };
    };
  };

  public query ({ caller }) func getMembersWithNoIssues() : async [Member] {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only authenticated users can view member statistics");
    };
    let issuedMemberIDs = Map.empty<MemberID, Bool>();
    for (record in issues.values()) {
      issuedMemberIDs.add(record.memberID, true);
    };
    members.values().toArray().filter(func(m) {
      switch (issuedMemberIDs.get(m.memberID)) {
        case (null) { true };
        case (?_) { false };
      };
    });
  };

  public query ({ caller }) func getMembersJoinedAfter(date : Time.Time) : async [Member] {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only authenticated users can view member information");
    };
    members.values().toArray().filter(func(m) { m.membershipDate > date });
  };

  // Get all members (admin only)
  public query ({ caller }) func getAllMembers() : async [Member] {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only librarians can view all members");
    };
    members.values().toArray();
  };

  // Get all librarians (admin only)
  public query ({ caller }) func getAllLibrarians() : async [Librarian] {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only librarians can view all librarians");
    };
    librarians.values().toArray();
  };

  // Get all issue records (admin only)
  public query ({ caller }) func getAllIssueRecords() : async [IssueRecord] {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only librarians can view all issue records");
    };
    issues.values().toArray();
  };
};
