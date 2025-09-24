import React, { useState, useEffect } from "react";
import { ChevronDown, HelpCircle, Play, Video } from "lucide-react";

import MainContainer from "../../components/MainContainer";
import MainHeader from "../../components/MainHeader";
import { Button } from "../../components/ui/button";
import { Input } from "../../components/ui/input";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger, AccordionItemProvider } from "../../components/ui/accordion";
import { i18n } from "../../translate/i18n";
import useHelps from "../../hooks/useHelps";

const Helps = () => {
	const [records, setRecords] = useState([]);
	const [searchTerm, setSearchTerm] = useState("");
	const { list } = useHelps()

	useEffect(() => {
		async function fetchData() {
			const helps = await list()
			setRecords(helps)
		}
		fetchData()
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [])

	// Filter records based on search term
	const filteredRecords = records.filter(record =>
		record.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
		record.description.toLowerCase().includes(searchTerm.toLowerCase())
	);

	const renderVideo = (record) => {
		const url = `https://www.youtube.com/embed/${record.video}`;
		return (
			<div className="relative w-full" style={{ paddingBottom: '56.25%' }}>
				<iframe 
					src={url} 
					title={record.title}
					className="absolute top-0 left-0 w-full h-full rounded-lg"
					style={{ border: 'none' }}
					allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" 
					allowFullScreen
				/>
			</div>
		)
	}

	const renderEmptyState = () => (
		<div className="flex flex-col items-center justify-center py-16 text-center">
			<div 
				className="flex items-center justify-center w-20 h-20 rounded-full mb-6"
				style={{ backgroundColor: '#E6F2FF' }}
			>
				<HelpCircle className="h-10 w-10" style={{ color: '#00142a' }} />
			</div>
			<h3 className="text-xl font-semibold mb-3" style={{ color: '#1E1E1E' }}>
				Nenhum tutorial encontrado
			</h3>
			<p className="text-sm max-w-md" style={{ color: '#5E5E5E' }}>
				{searchTerm 
					? "Nenhum tutorial corresponde aos critérios de busca."
					: "Não há tutoriais disponíveis no momento."
				}
			</p>
		</div>
	)

	const renderHelps = () => {
		if (filteredRecords.length === 0) {
			return renderEmptyState();
		}

		return (
			<Accordion type="single" collapsible className="w-full">
				{filteredRecords.map((record, index) => (
					<AccordionItemProvider key={index} value={`item-${index}`}>
						<AccordionItem value={`item-${index}`}>
							<AccordionTrigger 
								className="text-left hover:no-underline"
								style={{ 
									borderColor: '#DDDDDD',
									backgroundColor: '#FFFFFF'
								}}
							>
								<div className="flex items-center gap-4 flex-1">
									<div 
										className="flex items-center justify-center w-10 h-10 rounded-full flex-shrink-0"
										style={{ backgroundColor: '#E6F2FF' }}
									>
										<Video className="h-5 w-5" style={{ color: '#00142a' }} />
									</div>
									<div className="flex-1 text-left">
										<h3 className="font-semibold text-base" style={{ color: '#1E1E1E' }}>
											{record.title}
										</h3>
										<p className="text-sm mt-1" style={{ color: '#5E5E5E' }}>
											{record.description}
										</p>
									</div>
								</div>
							</AccordionTrigger>
							<AccordionContent 
								style={{ 
									borderColor: '#DDDDDD',
									backgroundColor: '#F9F9F9' 
								}}
							>
								<div className="p-4">
									{renderVideo(record)}
								</div>
							</AccordionContent>
						</AccordionItem>
					</AccordionItemProvider>
				))}
			</Accordion>
		)
	}

	return (
		<MainContainer>
			<MainHeader>
				<div className="px-6 py-4 w-full">
					<div className="flex items-center justify-between">
						<div className="flex-1">
							<h1 className="text-2xl font-bold" style={{ color: '#00142a' }}>
								{i18n.t("helps.title")}
							</h1>
							<p className="text-sm mt-2" style={{ color: '#5E5E5E' }}>
								Tutoriais e guias para usar o sistema
							</p>
						</div>
						
						<div className="flex items-center space-x-4 flex-shrink-0">
							<div className="relative">
								<Input
									placeholder="Buscar tutoriais..."
									value={searchTerm}
									onChange={(e) => setSearchTerm(e.target.value)}
									className="pl-4 h-11 w-80"
									style={{ 
										borderColor: '#DDDDDD',
										fontSize: '14px',
										borderRadius: '8px'
									}}
								/>
							</div>
						</div>
					</div>
				</div>
			</MainHeader>
			
			<div className="flex-1 overflow-hidden p-6">
				<div 
					className="h-full overflow-y-auto"
					style={{ 
						maxHeight: 'calc(100vh - 240px)',
						scrollbarWidth: 'thin',
						scrollbarColor: '#DDDDDD transparent'
					}}
				>
					<div 
						className="bg-white rounded-lg shadow-sm"
						style={{ 
							border: '1px solid #DDDDDD',
							minHeight: '200px'
						}}
					>
						{renderHelps()}
					</div>
				</div>
			</div>
		</MainContainer>
	);
};

export default Helps;
