import Button from './Button';
import { createPageNumbers } from '../../utils/pagination';

function Pagination({ meta, onChange }) {
  if (!meta || meta.totalPages <= 1) {
    return null;
  }

  const pages = createPageNumbers(meta.page, meta.totalPages);

  return (
    <div className="mt-4 flex flex-wrap items-center gap-2">
      <Button variant="secondary" disabled={!meta.hasPreviousPage} onClick={() => onChange(meta.page - 1)}>
        Previous
      </Button>
      {pages.map((page) => (
        <Button key={page} variant={page === meta.page ? 'primary' : 'secondary'} onClick={() => onChange(page)}>
          {page}
        </Button>
      ))}
      <Button variant="secondary" disabled={!meta.hasNextPage} onClick={() => onChange(meta.page + 1)}>
        Next
      </Button>
    </div>
  );
}

export default Pagination;
