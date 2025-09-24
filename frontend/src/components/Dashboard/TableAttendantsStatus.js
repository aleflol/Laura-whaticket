import React from "react";
import { Skeleton } from "../ui/skeleton";
import { Rating } from "../ui/rating";
import Icon from "../Icon";
import moment from 'moment';

export function RatingBox ({ rating }) {
    const ratingTrunc = rating === null ? 0 : Math.trunc(rating);
    return (
        <Rating
            value={ratingTrunc}
            max={3}
            readOnly
            size="sm"
        />
    );
}

export default function TableAttendantsStatus(props) {
    const { loading, attendants } = props;

    function renderList () {
        return attendants.map((a, k) => (
            <tr key={k} className="hover:bg-gray-50 transition-colors duration-150" style={{ borderBottom: '1px solid #F0F0F0' }}>
                {/* Nome */}
                <td className="px-6 py-4 text-base font-medium" style={{ color: '#1E1E1E' }}>
                    {a.name}
                </td>
                
                {/* Avaliações */}
                <td className="px-6 py-4 text-center">
                    <div 
                        className="inline-flex items-center justify-center cursor-pointer" 
                        title="1 - Insatisfeito, 2 - Satisfeito, 3 - Muito Satisfeito"
                    >
                        <RatingBox rating={a.rating} />
                    </div>
                </td>
                
                {/* Tempo Médio de Atendimento */}
                <td className="px-6 py-4 text-center text-base font-medium" style={{ color: '#5E5E5E' }}>
                    {formatTime(a.avgSupportTime, 2)}
                </td>
                
                {/* Status Online */}
                <td className="px-6 py-4 text-center">
                    <div className="inline-flex items-center justify-center">
                        { a.online ? (
                            <div className="flex items-center space-x-2">
                                <Icon name="check-circle" className="w-5 h-5" style={{ filter: 'invert(49%) sepia(28%) saturate(3777%) hue-rotate(97deg) brightness(89%) contrast(89%)' }} />
                                <span className="text-sm font-medium" style={{ color: '#22C55E' }}>Online</span>
                            </div>
                        ) : (
                            <div className="flex items-center space-x-2">
                                <Icon name="alert-circle" className="w-5 h-5" style={{ filter: 'invert(39%) sepia(92%) saturate(2706%) hue-rotate(348deg) brightness(95%) contrast(98%)' }} />
                                <span className="text-sm font-medium" style={{ color: '#EF4444' }}>Offline</span>
                            </div>
                        )}
                    </div>
                </td>
            </tr>
        ))
    }

	function formatTime(minutes){
		return moment().startOf('day').add(minutes, 'minutes').format('HH[h] mm[m]');
	}

    return ( !loading ? (
        <div className="bg-white rounded-xl shadow-sm overflow-hidden" style={{ border: '1px solid #DDDDDD' }}>
            {/* Header */}
            <div className="px-6 py-4 border-b" style={{ backgroundColor: '#F9F9F9', borderColor: '#DDDDDD' }}>
                <h3 className="text-lg font-semibold" style={{ color: '#1E1E1E' }}>
                    Status dos Atendentes
                </h3>
            </div>
            
            {/* Table */}
            <div className="overflow-x-auto">
                <table className="w-full">
                    <thead style={{ backgroundColor: '#F9F9F9' }}>
                        <tr>
                            <th className="px-6 py-3 text-left text-sm font-semibold uppercase tracking-wider" style={{ color: '#5E5E5E' }}>
                                Nome
                            </th>
                            <th className="px-6 py-3 text-center text-sm font-semibold uppercase tracking-wider" style={{ color: '#5E5E5E' }}>
                                Avaliações
                            </th>
                            <th className="px-6 py-3 text-center text-sm font-semibold uppercase tracking-wider" style={{ color: '#5E5E5E' }}>
                                T.M. de Atendimento
                            </th>
                            <th className="px-6 py-3 text-center text-sm font-semibold uppercase tracking-wider" style={{ color: '#5E5E5E' }}>
                                Status (Atual)
                            </th>
                        </tr>
                    </thead>
                    <tbody className="bg-white">
                        { renderList() }
                    </tbody>
                </table>
            </div>
            
            {/* Empty State */}
            {attendants && attendants.length === 0 && (
                <div className="px-6 py-12 text-center">
                    <div className="text-base" style={{ color: '#5E5E5E' }}>
                        Nenhum atendente encontrado
                    </div>
                </div>
            )}
        </div>
    ) : (
        <div className="bg-white rounded-xl shadow-sm overflow-hidden" style={{ border: '1px solid #DDDDDD' }}>
            <Skeleton className="h-[200px]" />
        </div>
    ))
}