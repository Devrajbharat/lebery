import React, { useState } from 'react';
import { useTheme } from '../context/ThemeContext';
import { Button, Badge } from './UI';
import { BookOpen, Heart, ShoppingCart } from 'lucide-react';

const BookCard = ({ book, onIssueClick, onReservationClick, onReadClick, isTeacher }) => {
  const { isDark } = useTheme();
  const [isWishlisted, setIsWishlisted] = useState(false);

  const available = book.availableQuantity > 0;

  return (
    <div
      className={`${
        isDark ? 'border-slate-700 bg-slate-900/80' : 'border-white/70 bg-white/85'
      } overflow-hidden rounded-[28px] border shadow-xl transition hover:-translate-y-1 hover:shadow-2xl`}
    >
      <div
        className={`relative flex h-64 w-full items-center justify-center text-4xl ${
          isDark ? 'bg-slate-800' : 'bg-gradient-to-br from-orange-100 via-rose-100 to-fuchsia-100'
        }`}
      >
        {book.coverImage ? (
          <img src={book.coverImage} alt={book.title} className="h-full w-full object-cover" />
        ) : (
          <div className="grid h-24 w-24 place-items-center rounded-full bg-white/70 text-slate-900 shadow-lg">
            <BookOpen size={40} />
          </div>
        )}
        <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-slate-950/70 to-transparent" />
      </div>

      <div className="p-4">
        <div className="mb-3 flex items-center justify-between gap-3">
          {book.category && <Badge variant="default">{book.category.name}</Badge>}
          <span
            className={`text-xs font-semibold uppercase tracking-[0.22em] ${
              isDark ? 'text-slate-400' : 'text-slate-500'
            }`}
          >
            {available ? 'Ready' : 'Booked'}
          </span>
        </div>
        <h3 className="mb-1 line-clamp-2 text-lg font-semibold">{book.title}</h3>
        <p className={`mb-3 text-sm ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
          {book.author}
        </p>

        <div
          className={`mb-4 rounded-2xl p-3 text-sm ${
            isDark ? 'bg-slate-800 text-slate-300' : 'bg-slate-50 text-slate-700'
          }`}
        >
          <p>
            Available:{' '}
            <span className={`font-bold ${available ? 'text-green-500' : 'text-red-500'}`}>
              {book.availableQuantity}/{book.quantity}
            </span>
          </p>
        </div>

        {!isTeacher && (
          <div className="space-y-2">
            <Button onClick={() => onReadClick?.(book._id)} variant="secondary" className="w-full" size="sm">
              <BookOpen size={16} className="inline mr-2" />
              Read Book
            </Button>
            {available ? (
              <Button onClick={() => onIssueClick(book._id)} className="w-full" size="sm">
                <ShoppingCart size={16} className="inline mr-2" />
                Issue Request
              </Button>
            ) : (
              <Button
                onClick={() => onReservationClick(book._id)}
                variant="secondary"
                className="w-full"
                size="sm"
              >
                Reserve Book
              </Button>
            )}
            <button
              onClick={() => setIsWishlisted(!isWishlisted)}
              className={`w-full rounded-full py-3 text-sm font-medium transition ${
                isWishlisted
                  ? 'bg-red-100 text-red-600'
                  : isDark
                  ? 'bg-slate-800 text-slate-300'
                  : 'bg-slate-100 text-slate-600'
              }`}
            >
              <Heart size={16} className="inline mr-2" />
              Wishlist
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default BookCard;
