import { useState } from "react";
import api from "../../services/api";
import { toast } from "react-toastify";

const useImageUpload = () => {
  const [uploading, setUploading] = useState(false);

  const uploadImage = async (file, oldImagePath = null) => {
    if (!file) {
      toast.error("Nenhum arquivo selecionado");
      return null;
    }

    // Validar tipo de arquivo
    if (!file.type.startsWith('image/')) {
      toast.error("Apenas arquivos de imagem são permitidos");
      return null;
    }

    // Validar tamanho (5MB máximo)
    if (file.size > 5 * 1024 * 1024) {
      toast.error("A imagem deve ter no máximo 5MB");
      return null;
    }

    setUploading(true);

    try {
      const formData = new FormData();
      formData.append('image', file);
      
      // Adicionar caminho da imagem antiga se fornecido
      if (oldImagePath) {
        formData.append('oldImagePath', oldImagePath);
      }

      const response = await api.post('/upload/products/image', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      toast.success("Imagem enviada com sucesso!");
      return response.data.imageUrl;
    } catch (err) {
      console.error("Erro no upload:", err);
      toast.error(err.response?.data?.error || "Erro ao enviar imagem");
      return null;
    } finally {
      setUploading(false);
    }
  };

  return { uploadImage, uploading };
};

export default useImageUpload;