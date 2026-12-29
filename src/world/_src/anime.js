(function () {
  'use strict';

  const table = document.querySelector('.anime__table');
  if (!table) return;

  const body = table.tBodies[0];
  const rows = Array.from(body.rows);
  const collator = new Intl.Collator('ru', { numeric: true });

  for (const header of table.tHead.rows[0].cells) {
    header.querySelector('button').addEventListener('click', () => {
      const descending = header.getAttribute('aria-sort') === 'ascending';
      table.querySelector('[aria-sort]').removeAttribute('aria-sort');
      header.setAttribute('aria-sort', descending ? 'descending' : 'ascending');

      function value(row) {
        const cell = row.cells[header.cellIndex];
        return cell.dataset.sort ?? cell.textContent.trim();
      }

      rows.sort((a, b) => {
        const left = value(a);
        const right = value(b);
        // Пустые оценки и комментарии всегда в конце, совпадения — по названию.
        if ((left === '') !== (right === '')) return left ? -1 : 1;
        return collator.compare(left, right) * (descending ? -1 : 1)
          || collator.compare(a.cells[0].textContent, b.cells[0].textContent);
      });
      body.append(...rows);
    });
  }
})();
