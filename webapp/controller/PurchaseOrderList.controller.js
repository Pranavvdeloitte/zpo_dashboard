sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/core/Fragment",
    "sap/ui/model/json/JSONModel",
    "sap/ui/core/BusyIndicator",
    "sap/ui/model/Filter",
    "sap/ui/model/FilterOperator"
], (Controller, Fragment, JSONModel, BusyIndicator, Filter, FilterOperator) => {
    "use strict";
    var mainModel;
    return Controller.extend("com.rockman.zmmmanagepurchaseorder.controller.PurchaseOrderList", {
        onInit() {
            // this.PurchaseOrderVH = this.getView().byId("PurchaseOrderVH");
            // this.oPurchaseOrderVHModel = new JSONModel(sap.ui.require.toUrl("com/rockman/zmmmanagepurchaseorder/model") +
            //     "/purchaseOrderVH.json");
            //this.getUserInfo();
            var model = this.getOwnerComponent().getModel();
            mainModel = this.getOwnerComponent().getModel("mainModel");
            var that = this;
            model.read("/ETS_PO", {
                success: function (oData) {
                    mainModel.setData(oData);
                    that.removeDuplicates(oData.results);
                },
                error: function (oError) { }
            });

        },

        removeDuplicates: function (oValues) {
            var aUniquePlant = oValues.map(function (item) {
                return item.Pname;
            }).filter(function (value, index, self) {
                return value && self.indexOf(value) === index;
            });
            var aUniquePo = oValues.map(function (item) {
                return item.Bsart;
            }).filter(function (value, index, self) {
                return value && self.indexOf(value) === index;
            });
            var aUniqueStatus = oValues.map(function (item) {
                return item.Status;
            }).filter(function (value, index, self) {
                return value && self.indexOf(value) === index;
            });
            mainModel.setProperty("/filterValuesPlant", aUniquePlant);
            mainModel.setProperty("/filterValuesPo", aUniquePo);
            mainModel.setProperty("/filterValuesStatus", aUniqueStatus);
        },
        onAfterRendering: function () {
            this.getView().addStyleClass("sapUiSizeCompact");
        },
        getUserInfo: function () {
            var sUrl = this.getBaseURL() + "/user-api/attributes";
            BusyIndicator.show();
            $.get({
                url: sUrl,
                success: function (oResp) {
                    BusyIndicator.hide();
                    if (oResp && oResp.user_uuid && oResp.user_uuid.length > 0) {
                        this.getCustomAttribute(oResp.user_uuid[0]);
                    }
                }.bind(this),
                error: function (error) {
                    BusyIndicator.hide();
                    //this.bindPurchaseOrderTable();
                }.bind(this)
            });
        },
        getBaseURL: function () {
            var appId = this.getOwnerComponent().getManifestEntry("/sap.app/id");
            var appPath = appId.replaceAll(".", "/");
            var appModulePath = jQuery.sap.getModulePath(appPath);
            return appModulePath;
        },
        getCustomAttribute: function (sUserID) {
            var sUrl = this.getBaseURL() + "/ias_api/scim/Users/" + sUserID;
            BusyIndicator.show();
            $.get({
                url: sUrl,
                headers: {
                    "Content-Type": "application/scim+json",
                },
                success: function (data) {
                    BusyIndicator.hide();
                    var oCustomData = data["urn:sap:cloud:scim:schemas:extension:custom:2.0:User"];
                    if (oCustomData && oCustomData.attributes && oCustomData.attributes.length > 0) {
                        var sCustomAttribute = oCustomData.attributes[0].value;
                        if (sCustomAttribute) {
                            //sCustomAttribute = "0000100217";
                            sCustomAttribute = "0000000017";
                            this.getModel().setHeaders({
                                "Supplier": sCustomAttribute
                            });
                        }
                    }
                    this.getModel("userInfo").setData(data);
                    this.bindPurchaseOrderTable();
                }.bind(this),
                error: function (error) {
                    BusyIndicator.hide();
                    this.bindPurchaseOrderTable();
                }.bind(this)
            });
        },
        bindPurchaseOrderTable: function () {
            var oTable = this.byId("idPurchaseOrderTable"); // <-- your table ID

            var oTemplate = new sap.m.ColumnListItem({
                type: "Navigation",
                vAlign: "Middle",
                cells: [
                    new sap.m.Text({ text: "{Bsart}" }),          // PO Type
                    new sap.m.Text({ text: "{Ebeln}" }),          // Purchase Order
                    new sap.m.Text({
                        text: {
                            path: "Aedat",
                            formatter: this.formatDate.bind(this)
                        }
                    }),
                    new sap.m.Text({                             // Net Value + Currency
                        text: "{Rlwrt}"
                    }),
                    new sap.m.Text({ text: "{Name}" }),           // Supplier Name
                    new sap.m.Text({ text: "{Pname}" }),          // Plant Name
                    new sap.m.Text({
                        text: {
                            path: "Kdate",
                            formatter: this.formatDate.bind(this)
                        }
                    }),          // Validity End Date
                    new sap.m.Text({ text: "{Status}" })          // Status
                ]
            });
            oTemplate.attachPress(this.onPurchaseOrderListPress, this);
            oTemplate.setType("Navigation");
            oTemplate.setVAlign("Middle");
            oTable.bindItems({
                path: "/ETS_PO",   // <-- update binding path
                template: oTemplate
            });
        },
        getRouter: function () {
            return sap.ui.core.UIComponent.getRouterFor(this);
        },

        onPurchaseOrderListPress: function (oEvent) {
            var sPONumber = oEvent.getSource().getAggregation("cells")[1].getText();
            this.getRouter().navTo("Detail", {
                PONumber: sPONumber
            });
        },
        onDataReceived: function (oEvent) {
            var oDataModel = this.getOwnerComponent().getModel();
            //oFilterData = this._getTableFilters();
            BusyIndicator.show();
            oDataModel.read("/ETS_PO/$count", {
                //filters: oFilterData.aFilters,
                success: function (oData, response) {
                    BusyIndicator.hide();
                    this.byId("idPurchaseOrderTitle").setText("Purchase Order (" + oData + ")");
                }.bind(this),
                error: function (oError) {
                    BusyIndicator.hide();
                    this.byId("idPurchaseOrderTitle").setText("Purchase Order (0)");
                }.bind(this)
            });
        },

        // onSearch: function(oEvent)
        // {
        //     var aSearch = oEvent.getSource().getValue();
        //     if(aSearch)
        //     {
        //     var aFilters = new Filter([new Filter("Bsart", FilterOperator.EQ, aSearch),
        //         new Filter("Pname", FilterOperator.EQ, aSearch),
        //         new Filter("Status", FilterOperator.EQ, aSearch)]);
        //     }
        //     var oTable = this.getView().byId("idPurchaseOrderTable");
        //     var oBinding = oTable.getBinding("items");
        //     oBinding.filter(aFilters, sap.ui.model.FilterType.Application);

        // },

        onClearFilter: function (oEvent) {
            //this.getView().byId("idSearchField").setValue("");
            this.getView().byId("idPurchaseOrderMBox").setSelectedKeys([]);
            this.getView().byId("idPlantMBox").setSelectedKeys([]);
            this.getView().byId("idStatusMBox").setSelectedKeys([]);
            var oQuotationTable = this.byId("idPurchaseOrderTable");
            var oBinding = oQuotationTable.getBinding("items");
            oBinding.filter([], sap.ui.model.FilterType.Application);
            mainModel.refresh();
            mainModel.updateBindings();
        },

        onGoFilter1: function (oEvent) {
            var aFilters = [];
            var aSelectedDateValue = this.getView().byId("idPurchaseOrderDateRange").getDateValue();
            var aSelectedDateValue2 = this.getView().byId("idPurchaseOrderDateRange").getSecondDateValue();
            var aSelectedKeys = this.getView().byId("idPurchaseOrderMBox").getSelectedKeys();
            var aSelectedKeys2 = this.getView().byId("idPlantMBox").getSelectedKeys();
            var aSelectedKeys3 = this.getView().byId("idStatusMBox").getSelectedKeys();
            if (aSelectedKeys.length > 0) {
                var oFilter1 = aSelectedKeys.map(function (sKey) {
                    return new Filter("Bsart", FilterOperator.EQ, sKey);
                });
                aFilters.push(
                    new Filter({
                        filters: oFilter1,
                        and: false
                    })
                );
            }
            if (aSelectedKeys2.length > 0) {
                var oFilter2 = aSelectedKeys2.map(function (sKey) {
                    return new Filter("Pname", FilterOperator.EQ, sKey);
                });
                aFilters.push(
                    new Filter({
                        filters: oFilter2,
                        and: false
                    })
                );
            }
            if (aSelectedKeys3.length > 0) {
                var oFilter3 = aSelectedKeys3.map(function (sKey) {
                    return new Filter("Status", FilterOperator.EQ, sKey);
                });
                aFilters.push(
                    new Filter({
                        filters: oFilter3,
                        and: false
                    })
                );
            }

            if (aSelectedDateValue) {
                var year = aSelectedDateValue.getFullYear();
                var month = String(aSelectedDateValue.getMonth() + 1).padStart(2, '0');
                var day = String(aSelectedDateValue.getDate()).padStart(2, '0');
                var formattedDate = year + month + day;

                 var year1 = aSelectedDateValue2.getFullYear();
                var month1 = String(aSelectedDateValue2.getMonth() + 1).padStart(2, '0');
                var day1 = String(aSelectedDateValue2.getDate()).padStart(2, '0');
                var formattedDate1 = year1 + month1 + day1;
                
                var oFilter4 = new Filter("Aedat", FilterOperator.EQ, formattedDate);
                var oFilter5 = new Filter("Aedat", FilterOperator.EQ, formattedDate1);
                aFilters = new Filter([oFilter4,oFilter5]);
            }

            var oTable = this.getView().byId("idPurchaseOrderTable");
            var oBinding = oTable.getBinding("items");
            oBinding.filter(aFilters, sap.ui.model.FilterType.Application);
            // let oFilterData = this._getTableFilters();
            // oTable.getBinding("items").filter(oFilterData.aFilters);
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

        _getTableFilters: function () {
            let aSearchFilter = [];
            let aExpandedCostCenterFilters = [],
                aCDSApprovalStateFilters = [];

            // Search Field Purchase Order
            var sSeachField = this.byId("idSearchField").getValue();
            if (sSeachField) {
                let aFilters = [];
                aFilters.push(this.createFilter("PurchaseOrder", sSeachField, 'Contains'));
                aFilters.push(this.createFilter("PurchaseOrderTypeName", sSeachField, 'Contains'));
                aSearchFilter.push(new Filter({
                    filters: aFilters,
                    and: false
                }));
            }

            // Purchase order
            var aPurchaseOrder = this.PurchaseOrderVH.getTokens();
            if (aPurchaseOrder.length > 0) {
                let aFilters = [];
                aPurchaseOrder.forEach(oToken => {
                    let oProperties = oToken.data("range");
                    let oFilter = this._getRangeFilter(oProperties);

                    aFilters.push(oFilter);
                });

                aSearchFilter.push(new Filter({
                    filters: aFilters,
                    and: false
                }));
            }

            // Supplier
            // var aSupplier = this.SupplierNumberVH.getTokens();
            // if (aSupplier.length > 0) {
            //     let aFilters = [];
            //     aSupplier.forEach(oToken => {
            //         aFilters.push(this.createFilter("Supplier", oToken.getKey(), 'EQ'));
            //     });
            //     aSearchFilter.push(new Filter({
            //         filters: aFilters,
            //         and: false
            //     }));
            // }

            // Purchasing Group
            // var aPurchasingGrp = this.PurchasingGroupVH.getTokens();
            // if (aPurchasingGrp.length > 0) {
            //     let aFilters = [];
            //     aPurchasingGrp.forEach(oToken => {
            //         aFilters.push(this.createFilter("PurchasingGroup", oToken.getKey(), 'EQ'));
            //     });
            //     aSearchFilter.push(new Filter({
            //         filters: aFilters,
            //         and: false
            //     }));
            // }

            // Company Code
            // var aCompanyCode = this.ComapnyCodeVH.getTokens();
            // if (aCompanyCode.length > 0) {
            //     let aFilters = [];
            //     aCompanyCode.forEach(oToken => {
            //         aFilters.push(this.createFilter("CompanyCode", oToken.getKey(), 'EQ'));
            //     });
            //     aSearchFilter.push(new Filter({
            //         filters: aFilters,
            //         and: false
            //     }));
            // }


            // Creation date picker
            let date1 = this.byId("idPurchaseOrderDateRange").getDateValue();
            let date2 = this.byId("idPurchaseOrderDateRange").getSecondDateValue();

            if (date1 && date2) {
                aSearchFilter.push(new Filter("PurchaseOrderDate", 'BT', date1, date2));
            }

            //if (date1 && date2)
            //    aSearchFilter.push(controls.createFilterBT('Creation_Date', this._changeDatesFromGMT(date1), date2))

            // All filters
            return {
                aFilters: [new Filter({
                    filters: aSearchFilter,
                    and: true
                })],
                aExpandedCostCenterFilters,
                aCDSApprovalStateFilters
            }
        },
    });
});