sap.ui.define([
	"sap/ui/core/mvc/Controller",
	"sap/ui/core/Fragment",
	"sap/ui/model/json/JSONModel",
	"sap/ui/core/BusyIndicator",
	"sap/ui/model/Filter",
	"sap/ui/model/FilterOperator",
	"sap/m/MessageBox"
], (Controller, Fragment, JSONModel, BusyIndicator, Filter, FilterOperator, MessageBox) => {
	"use strict";

	return Controller.extend("com.rockman.zmmmanagepurchaseorder.controller.Detail", {
		onInit() {
			this.getRouter().getRoute("Detail").attachPatternMatched(this._onRoutePatternMatched, this);
		},
		getRouter: function () {
			return sap.ui.core.UIComponent.getRouterFor(this);
		},
		formatDate: function (sDate) {
			if (!sDate) {
				return "";
			}
			// Expecting YYYYMMDD
			return sDate.substring(6, 8) + "." +
				sDate.substring(4, 6) + "." +
				sDate.substring(0, 4);
		},
		_onRoutePatternMatched: function (oEvent) {
			var oArgs = oEvent.getParameter("arguments");
			if (oArgs.PONumber) {
				this.getPODetails1(oArgs.PONumber);
			}
		},
		onConfirmationBtnPress: function () {
			var that = this;
			MessageBox.confirm("Are you sure you want to confirm?", {
				title: "Confirm",
				emphasizedAction: MessageBox.Action.OK,
				onClose: function (sAction) {
					if (sAction === MessageBox.Action.OK) {
						var viewModel = that.getView().getModel("viewModel");
						var sTime = new Date().toTimeString().slice(0, 8).replace(/:/g, "");
						var sDate = new Date().toISOString().slice(0, 10).replace(/-/g, "");
						var oPayload = {
							Ebeln: viewModel.getProperty("/Ebeln"),
							Budat: sDate,
							Time: sTime,
							ConfStatus: "X",
							Remarks: "PO confirmed"
						};

						// ✅ Confirm logic
						console.log("Confirmed");
						var oModel = that.getView().getModel(); // default OData model

						oModel.create("/ETY_POCONFIRMATIONSet", oPayload, {
							success: function (oResponse) {
								sap.m.MessageToast.show("PO confirmed successfully");
								console.log("Success:", oResponse);
							},
							error: function (oError) {
								sap.m.MessageBox.error("Error while confirming PO");
								console.error(oError);
							}
						});

					}
				}
			});
		},
		getRouter: function () {
			return sap.ui.core.UIComponent.getRouterFor(this);
		},

		onShipNoticePress: function (oEvent) {
			//var sPONumber = oEvent.getSource().getAggregation("cells")[1].getText();
			// this.getRouter().navTo("ShipNotice", {
			//     PONumber: sPONumber
			// });
			this.getRouter().navTo("ShipNotice");
		},
		onServiceInvoicePress: function (oEvent) {
			//var sPONumber = oEvent.getSource().getAggregation("cells")[1].getText();
			// this.getRouter().navTo("ShipNotice", {
			//     PONumber: sPONumber
			// });
			this.getRouter().navTo("ServiceInvoice");
		},
		_getColumnsByPOType: function (sPOType) {
			const mConfig = {
				ZC: [
					{ label: "Status", path: "Status" },
					{ label: "Short Text", path: "ShortText" },
					{ label: "Material ID", path: "Matnr" },
					{ label: "Control Code", path: "CtrlCode" },
					{ label: "Delivery Date", path: "DelDate" },
					{ label: "Order Quantity", path: "Menge", type: "Number" },
					{ label: "Order Unit", path: "Unit" },
					{ label: "Net Order Price", path: "Netpr", type: "Number" },
					{ label: "Net Order Value", path: "NetValue", type: "Number" },
					{ label: "Tax Code", path: "TaxCode" },
					{ label: "Pending Quantity", path: "PendQty", type: "Number" },
					{ label: "Pending Amount", path: "PendAmt", type: "Number" }
				],
				ZI: [
					{ label: "Status", path: "Status" },
					{ label: "Short Text", path: "ShortText" },
					{ label: "Material ID", path: "Matnr" },
					{ label: "Control Code", path: "CtrlCode" },
					{ label: "Delivery Date", path: "DelDate" },
					{ label: "Order Quantity", path: "Menge", type: "Number" },
					{ label: "Order Unit", path: "Unit" },
					{ label: "Net Order Price", path: "Netpr", type: "Number" },
					{ label: "Net Order Value", path: "NetValue", type: "Number" },
					{ label: "Tax Code", path: "TaxCode" },
					{ label: "Pending Quantity", path: "PendQty", type: "Number" },
					{ label: "Pending Amount", path: "PendAmt", type: "Number" }
				],
				NB: [
					{ label: "Status", path: "Status" },
					{ label: "Short Text", path: "ShortText" },
					{ label: "Material ID", path: "Matnr" },
					{ label: "Control Code", path: "CtrlCode" },
					{ label: "Delivery Date", path: "DelDate" },
					{ label: "Order Quantity", path: "Menge", type: "Number" },
					{ label: "Order Unit", path: "Unit" },
					{ label: "Net Order Price", path: "Netpr", type: "Number" },
					{ label: "Net Order Value", path: "NetValue", type: "Number" },
					{ label: "Tax Code", path: "TaxCode" },
					{ label: "Pending Quantity", path: "PendQty", type: "Number" },
					{ label: "Pending Amount", path: "PendAmt", type: "Number" }
				],
				ZSUB: [
					{ label: "Status", path: "Status" },
					{ label: "Short Text", path: "ShortText" },
					{ label: "Material ID", path: "Matnr" },
					{ label: "Control Code", path: "CtrlCode" },
					{ label: "Delivery Date", path: "DelDate" },
					{ label: "Order Quantity", path: "Menge", type: "Number" },
					{ label: "Order Unit", path: "Unit" },
					{ label: "Net Order Price", path: "Netpr", type: "Number" },
					{ label: "Net Order Value", path: "NetValue", type: "Number" },
					{ label: "Tax Code", path: "TaxCode" },
					{ label: "Pending Quantity", path: "PendQty", type: "Number" },
					{ label: "Pending Amount", path: "PendAmt", type: "Number" }
				],

				RSA: [
					{ label: "Status", path: "Status" },
					{ label: "Short Text", path: "ShortText" },
					{ label: "Material ID", path: "Matnr" },
					{ label: "Control Code", path: "CtrlCode" },
					{ label: "Delivery Date", path: "DelDate" },
					{ label: "Order Quantity", path: "Menge", type: "Number" },
					{ label: "Order Unit", path: "Unit" },
					{ label: "Net Order Price", path: "Netpr", type: "Number" },
					{ label: "Tax Code", path: "TaxCode" },
					{ label: "Schedule Quantity", path: "SchQty", type: "Number" }
				],

				ZSER: [
					{ label: "Status", path: "Status" },
					{ label: "Short Text", path: "ShortText" },
					{ label: "Order Quantity", path: "Menge", type: "Number" },
					{ label: "Net Order Price", path: "Netpr", type: "Number" },
					{ label: "Tax Code", path: "TaxCode" },
					{ label: "Pending Service Amount", path: "PendSrvAmt", type: "Number" },
					{ label: "Service Desc. Text", path: "Service_desc" },
					{ label: "Order Quantity", path: "Menge", type: "Number" },
					{ label: "Order Unit", path: "Unit" },
					{ label: "Per Order Price", path: "PerPrice", type: "Number" },
					{ label: "Net Price", path: "NetPrice", type: "Number" }
				]
			};

			return mConfig[sPOType] || [];
		},
		_buildItemsTable: function (sPOType) {
			const oTable = this.byId("tblItems");
			const aColumns = this._getColumnsByPOType(sPOType);

			oTable.removeAllColumns();
			oTable.removeAllItems();

			// Create columns
			aColumns.forEach(col => {
				oTable.addColumn(new sap.m.Column({
					header: new sap.m.Text({ text: col.label })
				}));
			});

			// Create row template
			const aCells = aColumns.map(col => {
				if (col.type === "Number") {
					return new sap.m.Input({
						value: `{viewModel>${col.path}}`,
						type: "Number",
						width: "100%"
					});
				}
				return new sap.m.Text({
					text: `{viewModel>${col.path}}`,
					width: "100%"
				});
			});

			const oTemplate = new sap.m.ColumnListItem({
				cells: aCells
			});

			oTable.bindItems({
				path: "viewModel>/ETY_POITEMSSet/results",
				template: oTemplate
			});
		},



		getPODetails1: function (sPONumber) {
			var oModel = this.getView().getModel();
			var oViewModel = this.getView().getModel("viewModel");
			var aFilters = [
				new sap.ui.model.Filter("Ebeln", sap.ui.model.FilterOperator.EQ, sPONumber)
			];

			var sUrl = "/ETS_POHEAD";
			var PoHeaderSet;
			var PoItemSet;
			BusyIndicator.show();
			oModel.read(sUrl, {
				urlParameters: {
					"$expand": "ETY_POITEMSSet"
				},
				filters: aFilters,
				success: function (oResp) {
					BusyIndicator.hide();

					PoHeaderSet = oResp.results[0];
					PoItemSet = oResp.results[0].ETY_POITEMSSet;
					oViewModel.setData(PoHeaderSet);
					var sPOType = oViewModel.getProperty("/Bsart"); // or POType field
					this._buildItemsTable(sPOType);

				}.bind(this),
				error: function (oError) {
					BusyIndicator.hide();

				}.bind(this)
			});
		},
	});
});