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
	var viewModel;

	return Controller.extend("com.rockman.zmmmanagepurchaseorder.controller.Detail", {
		onInit() {
			BusyIndicator.show();
			this.getRouter().getRoute("Detail").attachPatternMatched(this._onRoutePatternMatched, this);
		viewModel = this.getOwnerComponent().getModel("viewModel");
	BusyIndicator.hide();	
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
				emphasizedAction: MessageBox.Action.OK,
				onClose: function (sAction) {
					if (sAction === MessageBox.Action.OK) {
						BusyIndicator.show();
						//var viewModel = that.getView().getModel("viewModel");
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
								BusyIndicator.hide();
								MessageBox.success("PO confirmed successfully");
								console.log("Success:", oResponse);
							},
							error: function (oError) {
								BusyIndicator.hide();
								MessageBox.error("Error while confirming PO");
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
			//var sPONumber = this.getView().getModel("viewModel").getData().Ebeln;
			var sPONumber = viewModel.getData().Ebeln;
			this.getRouter().navTo("ShipNotice", {
			    PONumber: sPONumber
			});
			//this.getRouter().navTo("ShipNotice");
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
					{ label: "Item No", path: "Ebelp" },
					{ label: "Status", path: "Status" },
					{ label: "Short Text", path: "Txz01" },
					{ label: "Material ID", path: "Matnr" },
					{ label: "Control Code", path: "J_1bnbm" },
					{ label: "Delivery Date", path: "Eindt" },
					{ label: "Order Quantity", path: "Menge", type: "Number" },
					{ label: "Order Unit", path: "Meins" },
					{ label: "Net Order Price", path: "Netpr", type: "Number" },
					{ label: "Net Order Value", path: "Netwr", type: "Number" },
					{ label: "Tax Code", path: "Mwskz" },
					{ label: "Pending Quantity", path: ["Menge", "Wemng"], type: "Number", formatter: ".formatQuantity" },
					{ label: "Pending Amount", path: ["Mwskz", "Meins"], type: "Number", formatter: ".formatPendingAmount", }
				],
				ZI: [
					{ label: "Item No", path: "Ebelp" },
					{ label: "Status", path: "Status" },
					{ label: "Short Text", path: "Txz01" },
					{ label: "Material ID", path: "Matnr" },
					{ label: "Control Code", path: "J_1bnbm" },
					{ label: "Delivery Date", path: "Eindt" },
					{ label: "Order Quantity", path: "Menge", type: "Number" },
					{ label: "Order Unit", path: "Meins" },
					{ label: "Net Order Price", path: "Netpr", type: "Number" },
					{ label: "Net Order Value", path: "Netwr", type: "Number" },
					{ label: "Tax Code", path: "Mwskz" },
					{ label: "Pending Quantity", path: ["Menge", "Wemng"], type: "Number", formatter: ".formatQuantity" },
					{ label: "Pending Amount", path: ["Mwskz", "Meins"], type: "Number", formatter: ".formatPendingAmount", }
				],
				NB: [
					{ label: "Item No", path: "Ebelp" },
					{ label: "Status", path: "Status" },
					{ label: "Short Text", path: "Txz01" },
					{ label: "Material ID", path: "Matnr" },
					{ label: "Control Code", path: "J_1bnbm" },
					{ label: "Delivery Date", path: "Eindt" },
					{ label: "Order Quantity", path: "Menge", type: "Number" },
					{ label: "Order Unit", path: "Meins" },
					{ label: "Net Order Price", path: "Netpr", type: "Number" },
					{ label: "Net Order Value", path: "Netwr", type: "Number" },
					{ label: "Tax Code", path: "Mwskz" },
					{ label: "Pending Quantity", path: ["Menge", "Wemng"], type: "Number", formatter: ".formatQuantity" },
					{ label: "Pending Amount", path: ["Mwskz", "Meins"], type: "Number", formatter: ".formatPendingAmount", }
				],
				ZSUB: [
					{ label: "Item No", path: "Ebelp" },
					{ label: "Status", path: "Status" },
					{ label: "Short Text", path: "Txz01" },
					{ label: "Material ID", path: "Matnr" },
					{ label: "Control Code", path: "J_1bnbm" },
					{ label: "Delivery Date", path: "Eindt" },
					{ label: "Order Quantity", path: "Menge", type: "Number" },
					{ label: "Order Unit", path: "Meins" },
					{ label: "Net Order Price", path: "Netpr", type: "Number" },
					{ label: "Net Order Value", path: "Netwr", type: "Number" },
					{ label: "Tax Code", path: "Mwskz" },
					{ label: "Pending Quantity", path: ["Menge", "Wemng"], type: "Number", formatter: ".formatQuantity" },
					{ label: "Pending Amount", path: ["Mwskz", "Meins"], type: "Number", formatter: ".formatPendingAmount", }
				],

				RSA: [
					{ label: "Item No", path: "Ebelp" },
					{ label: "Status", path: "Status" },
					{ label: "Short Text", path: "Txz01" },
					{ label: "Material ID", path: "Matnr" },
					{ label: "Control Code", path: "J_1bnbm" },
					{ label: "Delivery Date", path: "Eindt" },
					{ label: "Order Quantity", path: "Menge", type: "Number" },
					{ label: "Order Unit", path: "Meins" },
					{ label: "Net Order Price", path: "Netpr", type: "Number" },
					{ label: "Tax Code", path: "Mwskz" },
					{ label: "Schedule Quantity", path: ["Menge", "Wemng"], type: "Number", formatter: ".formatQuantity" }
				],

				ZSER: [
					{ label: "Item No", path: "Ebelp" },
					{ label: "Status", path: "Status" },
					{ label: "Short Text", path: "Txz01" },
					{ label: "Order Quantity", path: "Menge", type: "Number" },
					{ label: "Order Unit", path: "Unit" },
					{ label: "Per Order Price", path: "PerPrice", type: "Number" },
					{ label: "Net Order Price", path: "Netpr", type: "Number" },
					{ label: "Tax Code", path: "TaxCode" },
					{ label: "Pending Service Amount", path: "PendSrvAmt", type: "Number" },

				]
			};

			return mConfig[sPOType] || [];
		},
		formatPendingAmount: function (Mwskz, Meins) {
			var nMwskz = parseFloat(Mwskz) || 0;
			var nMeins = parseFloat(Meins) || 0;

			return (nMwskz * nMeins).toFixed(2);
		},
		formatQuantity: function (Menge, Wemng) {
			var nMenge = parseFloat(Menge) || 0;
			var nWemng = parseFloat(Wemng) || 0;

			return (nMwskz - nMeins).toFixed(2);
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
					// return new sap.m.Input({
					// 	value: `{viewModel>${col.path}}`,
					// 	type: "Number",
					// 	width: "100%"
					// });
					return new sap.m.Text({
						text: `{viewModel>${col.path}}`,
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
			var oViewModel = viewModel;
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

					//PoHeaderSet = oResp.results[0];
					//PoItemSet = oResp.results[0].ETY_POITEMSSet;
					sessionStorage.setItem("PO_DATA", JSON.stringify(oResp.results[0]));
					oViewModel.setData(oResp.results[0]);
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