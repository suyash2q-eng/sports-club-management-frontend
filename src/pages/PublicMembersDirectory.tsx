import { ErrorState, LoadingState } from "@/components/ui/States";
import { SearchBox } from "@/components/ui/SearchBox";
import type { MemberSummary } from "@/types";

interface PublicMembersDirectoryProps {
  members: MemberSummary[];
  search: string;
  onSearchChange: (value: string) => void;
  loading: boolean;
  error: boolean;
  onRetry: () => void;
}

export function PublicMembersDirectory({
  members,
  search,
  onSearchChange,
  loading,
  error,
  onRetry,
}: PublicMembersDirectoryProps) {
  if (loading) return <LoadingState label="Loading the member roster…" />;
  if (error) {
    return (
      <ErrorState
        message="We couldn’t load the member roster."
        onRetry={onRetry}
      />
    );
  }

  return (
    <section className="public-member-directory" aria-label="Club member roster">
      <div className="public-member-tools">
        <SearchBox
          value={search}
          onChange={onSearchChange}
          placeholder="Search member or sport…"
          label="Search members by name or sport"
        />
        <span>{members.length} members listed</span>
      </div>
      {members.length ? (
        <ul className="public-member-list">
          {members.map((member, index) => (
            <li
              className="public-member-row"
              key={`${member.name}-${index}`}
            >
              <strong>{member.name}</strong>
              <span>
                {member.sports.length
                  ? member.sports.join(" / ")
                  : "No sport recorded"}
              </span>
            </li>
          ))}
        </ul>
      ) : (
        <div className="member-directory-empty" role="status">
          <span>NO MEMBER RECORDS</span>
          <h2>The member roster is empty.</h2>
          <p>Member names and enrolled sports will appear here when available.</p>
        </div>
      )}
    </section>
  );
}
