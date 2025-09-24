import React, { useState, useEffect } from "react";
import { makeStyles } from "@material-ui/core/styles";

import ModalImage from "react-modal-image";
import api from "../../services/api";

const useStyles = makeStyles(theme => ({
	messageMedia: {
		objectFit: "cover",
		width: 250,
		height: 200,
		borderTopLeftRadius: 8,
		borderTopRightRadius: 8,
		borderBottomLeftRadius: 8,
		borderBottomRightRadius: 8,
	},
	// Ajuste do z-index do modal para não interferir com outros elementos
	modalContainer: {
		'& .__react_modal_image__modal_container': {
			zIndex: '1000 !important', // Reduzir z-index de 5000 para 1000
		}
	}
}));

const ModalImageCors = ({ imageUrl }) => {
	const classes = useStyles();
	const [fetching, setFetching] = useState(true);
	const [blobUrl, setBlobUrl] = useState("");

	useEffect(() => {
		if (!imageUrl) return;
		const fetchImage = async () => {
			try {
				const { data, headers } = await api.get(imageUrl, {
					responseType: "blob",
				});
				const url = window.URL.createObjectURL(
					new Blob([data], { type: headers["content-type"] })
				);
				setBlobUrl(url);
				setFetching(false);
			} catch (error) {
				console.error("Erro ao carregar imagem:", error);
				setFetching(false);
			}
		};
		fetchImage();

		// Cleanup function para revogar URLs blob quando componente for desmontado
		return () => {
			if (blobUrl) {
				window.URL.revokeObjectURL(blobUrl);
			}
		};
	}, [imageUrl, blobUrl]);

	// Se não há URL da imagem, não renderizar o componente
	if (!imageUrl) return null;

	return (
		<div className={classes.modalContainer}>
			<ModalImage
				className={classes.messageMedia}
				smallSrcSet={fetching ? imageUrl : blobUrl}
				medium={fetching ? imageUrl : blobUrl}
				large={fetching ? imageUrl : blobUrl}
				alt="image"
				// Propriedades para melhor controle do modal
				showRotate={false}
				hideDownload={true}
			/>
		</div>
	);
};

export default ModalImageCors;
