import React from "react";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";

const PrintOrder = ({ orders = [], onClose }) => {
  const printOrders = () => {
    const printWindow = window.open('', '_blank');
    
    const printContent = `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="UTF-8">
          <title>Impressão de Pedidos</title>
          <style>
            @page {
              size: 80mm auto;
              margin: 0;
              padding: 0;
            }
            
            * {
              margin: 0;
              padding: 0;
              box-sizing: border-box;
            }
            
            body {
              font-family: 'Courier New', monospace;
              font-size: 9px;
              line-height: 1.2;
              color: #000;
              width: 80mm;
              padding: 2mm;
              background: white;
            }
            
            .order {
              border-bottom: 1px dashed #000;
              padding-bottom: 8px;
              margin-bottom: 8px;
              page-break-inside: avoid;
            }
            
            .order:last-child {
              border-bottom: none;
              margin-bottom: 0;
            }
            
            .header {
              text-align: center;
              font-weight: bold;
              font-size: 11px;
              margin-bottom: 6px;
              border-bottom: 1px solid #000;
              padding-bottom: 4px;
            }
            
            .order-info {
              margin-bottom: 4px;
            }
            
            .order-number {
              font-weight: bold;
              font-size: 10px;
            }
            
            .customer-info {
              margin-bottom: 4px;
            }
            
            .items {
              margin: 4px 0;
            }
            
            .item {
              display: flex;
              justify-content: space-between;
              margin-bottom: 1px;
              font-size: 8px;
            }
            
            .item-left {
              flex: 1;
              overflow: hidden;
              text-overflow: ellipsis;
              white-space: nowrap;
              margin-right: 4px;
            }
            
            .item-price {
              white-space: nowrap;
            }
            
            .total {
              border-top: 1px solid #000;
              padding-top: 2px;
              text-align: right;
              font-weight: bold;
              font-size: 10px;
            }
            
            .status {
              text-align: center;
              font-weight: bold;
              margin: 2px 0;
              padding: 1px;
              border: 1px solid #000;
            }
            
            .datetime {
              font-size: 7px;
              text-align: center;
              margin-bottom: 4px;
            }
            
            .separator {
              text-align: center;
              margin: 6px 0;
              font-size: 8px;
            }
            
            @media print {
              .no-print {
                display: none;
              }
              
              body {
                -webkit-print-color-adjust: exact;
                print-color-adjust: exact;
              }
            }
          </style>
        </head>
        <body>
          ${orders.map(order => `
            <div class="order">
              <div class="header">PEDIDO</div>
              
              <div class="order-info">
                <div class="order-number">Nº ${order.id}</div>
                <div class="datetime">${format(new Date(order.createdAt), "dd/MM/yyyy HH:mm", { locale: ptBR })}</div>
              </div>
              
              <div class="customer-info">
                <div><strong>Cliente:</strong> ${order.customerName}</div>
                <div><strong>Telefone:</strong> ${order.customerPhone}</div>
              </div>
              
              <div class="status">STATUS: ${getStatusLabel(order.status)}</div>
              
              ${order.items && order.items.length > 0 ? `
                <div class="items">
                  <div style="border-bottom: 1px solid #000; margin-bottom: 2px; padding-bottom: 1px;">
                    <strong>ITENS:</strong>
                  </div>
                  ${order.items.map(item => `
                    <div class="item">
                      <div class="item-left">
                        ${item.quantity}x ${item.productName}
                      </div>
                      <div class="item-price">
                        R$ ${parseFloat(item.price || 0).toFixed(2)}
                      </div>
                    </div>
                  `).join('')}
                </div>
              ` : ''}
              
              <div class="total">
                TOTAL: R$ ${parseFloat(order.totalAmount || 0).toFixed(2)}
              </div>
              
              ${order.notes ? `
                <div style="margin-top: 4px; font-size: 8px;">
                  <strong>Observações:</strong><br>
                  ${order.notes}
                </div>
              ` : ''}
            </div>
          `).join('')}
          
          <div class="separator">
            ================================
          </div>
          
          <div style="text-align: center; font-size: 7px;">
            Impresso em: ${format(new Date(), "dd/MM/yyyy HH:mm", { locale: ptBR })}
          </div>
        </body>
      </html>
    `;
    
    printWindow.document.write(printContent);
    printWindow.document.close();
    
    // Aguardar o carregamento e imprimir
    printWindow.onload = () => {
      setTimeout(() => {
        printWindow.print();
        printWindow.close();
        if (onClose) onClose();
      }, 500);
    };
  };

  const getStatusLabel = (status) => {
    const statusLabels = {
      pending: "PENDENTE",
      confirmed: "CONFIRMADO", 
      preparing: "PREPARANDO",
      ready: "PRONTO",
      out_for_delivery: "SAIU P/ ENTREGA",
      delivered: "ENTREGUE",
      cancelled: "CANCELADO",
    };
    return statusLabels[status] || "PENDENTE";
  };

  // Auto-executar impressão quando componente é montado
  React.useEffect(() => {
    if (orders.length > 0) {
      printOrders();
    }
  }, [orders]);

  return null; // Componente invisível
};

export default PrintOrder;