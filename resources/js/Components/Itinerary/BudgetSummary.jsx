import { useMemo, useState, useId } from 'react';
import { ChevronDownIcon } from '@heroicons/react/24/outline';

/**
 * BudgetSummary Component - Panel budget dengan rincian per kategori.
 *
 * Warna kategori (ungu, biru, hijau, amber) hanya dipakai sebagai kode grafik;
 * teks dan latar memakai token semantik agar kontras AA di mode terang dan gelap.
 *
 * @param {Object} budget - Budget breakdown object from ItineraryService
 * @param {number} paxCount - Number of travelers
 * @param {boolean} isSticky - Whether to make it sticky on scroll
 */
export default function BudgetSummary({
    budget = {},
    paxCount = 1,
    isSticky = true,
    className = '',
}) {
    const [isExpanded, setIsExpanded] = useState(true);

    const {
        transport_cost = 0,
        ticket_cost = 0,
        lodging_cost = 0,
        estimated_food_cost = 0,
        total_budget = 0,
    } = budget;

    // Format currency
    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            minimumFractionDigits: 0,
            maximumFractionDigits: 0,
        }).format(amount);
    };

    // Budget categories with colors
    const categories = useMemo(() => [
        {
            label: 'Tiket Masuk',
            amount: ticket_cost,
            color: '#8B5CF6', // Purple
            icon: '🎟️',
        },
        {
            label: 'Transportasi',
            amount: transport_cost,
            color: '#3B82F6', // Blue
            icon: '🚗',
        },
        {
            label: 'Penginapan',
            amount: lodging_cost,
            color: '#10B981', // Green
            icon: '🏨',
        },
        {
            label: 'Makan (Est.)',
            amount: estimated_food_cost,
            color: '#F59E0B', // Amber
            icon: '🍜',
        },
    ].filter(cat => cat.amount > 0), [ticket_cost, transport_cost, lodging_cost, estimated_food_cost]);

    // Calculate percentages for pie chart simulation
    const percentages = useMemo(() => {
        if (total_budget === 0) return categories.map(() => 0);
        return categories.map(cat => (cat.amount / total_budget) * 100);
    }, [categories, total_budget]);

    // Per person cost
    const perPersonCost = paxCount > 0 ? total_budget / paxCount : total_budget;

    const contentId = useId();

    return (
        <div className={`${isSticky ? 'lg:sticky lg:top-6' : ''} ${className}`}>
            <div className="overflow-hidden rounded-card border border-secondary bg-main shadow-sm">
                {/* Header */}
                <button
                    type="button"
                    onClick={() => setIsExpanded(!isExpanded)}
                    aria-expanded={isExpanded}
                    aria-controls={contentId}
                    className="flex min-h-[56px] w-full items-center justify-between gap-4 bg-button px-5 py-4 text-left text-button-text transition-colors duration-200 hover:bg-button/90"
                >
                    <div>
                        <h2 className="text-h4">Estimasi budget</h2>
                        <p className="mt-0.5 text-sm">
                            {paxCount} orang • {categories.length} kategori
                        </p>
                    </div>
                    <div className="text-right">
                        <p className="font-display text-xl font-bold tabular-nums">{formatCurrency(total_budget)}</p>
                        {paxCount > 1 && (
                            <p className="text-sm">
                                {formatCurrency(perPersonCost)}/orang
                            </p>
                        )}
                    </div>
                </button>

                {/* Collapsible Content */}
                {isExpanded && (
                    <div id={contentId} className="space-y-4 p-5">
                        {/* Visual Progress Bar */}
                        <div className="flex h-3 overflow-hidden rounded-full bg-secondary" role="img" aria-label="Proporsi budget per kategori">
                            {categories.map((cat, index) => (
                                <div
                                    key={cat.label}
                                    className="h-full transition-all duration-500"
                                    style={{
                                        width: `${percentages[index]}%`,
                                        backgroundColor: cat.color,
                                    }}
                                    title={`${cat.label}: ${percentages[index].toFixed(1)}%`}
                                />
                            ))}
                        </div>

                        {/* Category Breakdown */}
                        <div className="space-y-1">
                            {categories.map((cat, index) => (
                                <div
                                    key={cat.label}
                                    className="flex min-h-[40px] items-center justify-between gap-3 rounded-control px-2 py-1.5 transition-colors hover:bg-secondary/40"
                                >
                                    <div className="flex min-w-0 items-center gap-3">
                                        <span
                                            className="h-3 w-3 shrink-0 rounded-full"
                                            style={{ backgroundColor: cat.color }}
                                            aria-hidden="true"
                                        />
                                        <span className="text-base" aria-hidden="true">{cat.icon}</span>
                                        <span className="truncate text-sm text-headline">{cat.label}</span>
                                    </div>
                                    <div className="shrink-0 text-right">
                                        <p className="font-medium tabular-nums text-headline">
                                            {formatCurrency(cat.amount)}
                                        </p>
                                        <p className="text-xs text-paragraph">
                                            {percentages[index].toFixed(0)}%
                                        </p>
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* Fixed vs Variable Costs */}
                        <div className="grid grid-cols-2 gap-3 text-center">
                            <div className="rounded-control bg-secondary p-3">
                                <p className="text-xs font-semibold text-button">Biaya tetap</p>
                                <p className="mt-1 font-semibold tabular-nums text-headline">
                                    {formatCurrency(ticket_cost + lodging_cost)}
                                </p>
                                <p className="mt-1 text-xs text-paragraph">
                                    Tiket + penginapan
                                </p>
                            </div>
                            <div className="rounded-control bg-secondary p-3">
                                <p className="text-xs font-semibold text-paragraph">Biaya variabel</p>
                                <p className="mt-1 font-semibold tabular-nums text-headline">
                                    {formatCurrency(transport_cost + estimated_food_cost)}
                                </p>
                                <p className="mt-1 text-xs text-paragraph">
                                    Transport + makan
                                </p>
                            </div>
                        </div>

                        {/* Tips */}
                        <p className="rounded-control border border-secondary bg-background p-3 text-xs text-paragraph">
                            <strong className="text-headline">Tips:</strong> Biaya transportasi dapat berubah sesuai urutan destinasi.
                            Coba atur ulang itinerary untuk mengoptimalkan biaya.
                        </p>
                    </div>
                )}

                {/* Collapsed View */}
                {!isExpanded && (
                    <div className="border-t border-secondary bg-background p-3">
                        <div className="flex flex-wrap items-center justify-center gap-4 text-xs text-paragraph">
                            {categories.slice(0, 3).map(cat => (
                                <span key={cat.label} className="flex items-center gap-1 tabular-nums">
                                    {cat.icon} {formatCurrency(cat.amount)}
                                </span>
                            ))}
                            <ChevronDownIcon className="h-4 w-4" aria-hidden="true" />
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
