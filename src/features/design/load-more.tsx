import { btnPrimary } from "@/utils/tokens";

interface LoadMoreProps {
  visible: number;
  total: number;
  loading: boolean;
  onLoadMore: () => void;
}

export default function LoadMore({
  visible,
  total,
  loading,
  onLoadMore,
}: LoadMoreProps) {
  if (total === 0) return null;

  return (
    <div className="flex flex-col items-center gap-3 mt-8 sm:mt-10">
      <p className="text-xs sm:text-sm text-gray-500">
        Showing {visible} of {total} looks
      </p>
      {visible < total && (
        <button
          onClick={onLoadMore}
          disabled={loading}
          className={`w-full sm:w-auto px-6 py-2.5 text-md rounded-full ${btnPrimary} inline-flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed`}
        >
          {loading ? (
            <>
              <svg
                className="animate-spin h-4 w-4"
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
              >
                <circle
                  className="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="4"
                />
                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                />
              </svg>
              Loading...
            </>
          ) : (
            "Load more looks"
          )}
        </button>
      )}
    </div>
  );
}