import TopBar from "../../components/TopBar/TopBar";

import { useMutation, useQuery, useQueryClient } from "react-query";
import { deleteBeneficiary, getAllBeneficiaries } from "../../api/serverApi";
import { Plus, Trash, X, DotsVertical, Edit } from "@mynaui/icons-react";
import useNavigateWithQuery from "@/hooks/useNavigateWithQuery";
import React, { useState } from "react";
import { toast } from "react-toastify";
import Row from "../../UI/row/Row";
import {
	Modal,
	ModalContent,
	ModalHeader,
	ModalBody,
	ModalFooter,
	useDisclosure,
	Card,
	CardHeader,
	CardBody,
	Button,
	Table,
	TableHeader,
	TableColumn,
	TableBody,
	TableRow,
	TableCell,
	Dropdown,
	DropdownTrigger,
	DropdownMenu,
	DropdownItem,
	Pagination,
	Input,
} from "@heroui/react";
import { useSearchParams } from "react-router-dom";
const BeneficiariesPage = () => {
	//hooks
	const navigate = useNavigateWithQuery();
	const queryClient = useQueryClient();
	const { isOpen, onOpen, onOpenChange, onClose } = useDisclosure();
	//states
	const [searchParams, setSearchParams] = useSearchParams();
	const page = parseInt(searchParams.get("page")) || 1;
	const rowsPerPage = parseInt(searchParams.get("rowsPerPage")) || 5;
	const [pages, setPages] = useState(1);
	const [total, setTotal] = useState("");
	const [selectedItems, setSelectedItems] = useState(new Set());
	const [selectedItemsArr, setSelectedItemsArr] = useState([]);
	const [dialogMode, setDialogMode] = useState("");
	const [beneficiaries, setBeneficiaries] = useState([]);
	const [dialogPayload, setDialogPayload] = useState(null);
	const [nameFilter, setNameFilter] = useState("");
	//queries
	useQuery({
		queryKey: ["beneficiaries", page - 1, rowsPerPage, nameFilter],
		queryFn: getAllBeneficiaries,
		select: (res) => {
			return res.data;
		},
		onSuccess: (data) => {
			setBeneficiaries(data.beneficiaries);
			setPages(Math.ceil(data.total / rowsPerPage));
			setTotal(data.total);
		},
	});
	const deleteMutation = useMutation({
		mutationFn: deleteBeneficiary,
		onSuccess: () => {
			toast.success("تم الحذف بنجاح", {
				position: toast.POSITION.TOP_CENTER,
			});
			queryClient.invalidateQueries({ queryKey: ["beneficiaries"] });
			setDialogMode("");
			setSelectedItems(new Set());
			onClose();
		},
		onError: (err) => {
			toast.error(err.response.data.message, {
				position: toast.POSITION.TOP_CENTER,
			});
			setDialogMode("");
			onClose();
		},
	});
	//functions
	//functions
	const onRowsPerPageChange = React.useCallback(
		(e) => {
			const newRowsPerPage = Number(e.target.value);
			setSearchParams({
				page: "1", // Reset to first page when changing rows per page
				rowsPerPage: newRowsPerPage.toString(),
			});
		},
		[setSearchParams]
	);
	const handlePageChange = (newPage) => {
		setSearchParams({
			page: newPage.toString(),
			rowsPerPage: rowsPerPage.toString(),
		});
	};

	return (
		<div className="w-full h-full overflow-auto ">
			<Modal isOpen={isOpen} onOpenChange={onOpenChange} size="xl">
				<ModalContent>
					{() => (
						<>
							<ModalHeader className="flex flex-col gap-1 text-center bg-primary text-default-50">
								{dialogMode === "delete" && "حذف سندات قبض"}
							</ModalHeader>
							<ModalBody dir="rtl">
								{dialogMode === "delete" && (
									<div>
										{`هل انت متاكد من حذف المستفيد  ${dialogPayload?.name}  ؟`}
									</div>
								)}
							</ModalBody>
							<ModalFooter>
								<Button
									variant="flat"
									onPress={() => {
										onClose();
									}}
									color="warning"
									startContent={<X />}
								>
									الغاء
								</Button>
								{dialogMode === "delete" && (
									<Button
										color="danger"
										onPress={() => {
											console.log(`dialogPayload`, dialogPayload);
											if (dialogPayload?.id)
												deleteMutation.mutate([dialogPayload.id]);
										}}
										startContent={<Trash />}
									>
										تأكيد
									</Button>
								)}
							</ModalFooter>
						</>
					)}
				</ModalContent>
			</Modal>
			<TopBar
				right={
					<>
						<Button
							onPress={() => {
								navigate("./add");
							}}
							color="primary"
							startContent={<Plus />}
						>
							اضافة
						</Button>
					</>
				}
			/>
			<div className="w-full p-5 pb-16">
				<Card>
					<CardHeader className="bg-primary text-default-50 font-bold text-medium">
						المستفيدين
					</CardHeader>
					<CardBody>
						<Row flex={[1, 4]}>
							<Input
								value={nameFilter}
								label="البحث بواسطه الاسم"
								onChange={(e) => setNameFilter(e.target.value)}
							/>
							<></>
						</Row>
						<Table
							aria-labelledby="table"
							bottomContent={
								<div className="py-2 px-2 flex justify-between items-center">
									<span className="text-default-400 text-small">
										الاجمالي {total} حركة
									</span>
									<Pagination
										showControls
										showShadow
										color="primary"
										page={page}
										total={pages}
										onChange={handlePageChange}
									/>
									<label className="flex items-center text-default-400 text-small">
										النتائج لكل صفحة:
										<select
											className="bg-transparent outline-none text-default-400 text-small"
											onChange={onRowsPerPageChange}
											value={rowsPerPage}
										>
											<option value="5">5</option>
											<option value="10">10</option>
											<option value="15">15</option>
										</select>
									</label>
								</div>
							}
							// selectionMode="multiple"
							selectedKeys={selectedItems}
							onSelectionChange={(keys) => {
								if (typeof keys === "string" && keys === "all") {
									setSelectedItems(
										new Set(beneficiaries.map((item) => `${item.id}`))
									);
								} else {
									setSelectedItems(new Set(keys));
								}
							}}
							bottomContentPlacement="outside"
						>
							<TableHeader>
								<TableColumn>م</TableColumn>
								<TableColumn>الاسم</TableColumn>
								<TableColumn>الرقم المالي</TableColumn>
								<TableColumn>خيارات</TableColumn>
							</TableHeader>
							<TableBody>
								{beneficiaries &&
									beneficiaries.map((beneficiary) => {
										return (
											<TableRow key={beneficiary.id}>
												<TableCell>{beneficiary.id}</TableCell>
												<TableCell>{beneficiary.name}</TableCell>
												<TableCell>{beneficiary.financial_num}</TableCell>
												<TableCell>
													<div className="relative flex justify-center items-center gap-2">
														<Dropdown>
															<DropdownTrigger>
																<Button isIconOnly variant="light">
																	<DotsVertical size="40" />
																</Button>
															</DropdownTrigger>
															<DropdownMenu
																dir="rtl"
																onAction={(key) => {
																	if (key === "edit") {
																		navigate("./edit", {
																			state: { id: beneficiary.id },
																		});
																	}

																	if (key === "delete") {
																		setDialogMode("delete");
																		setDialogPayload({
																			id: beneficiary.id,
																			name: beneficiary.name,
																		});
																		onOpen();
																	}
																}}
															>
																<DropdownItem
																	key="delete"
																	className="text-danger"
																	color="danger"
																	startContent={<Trash />}
																>
																	حذف
																</DropdownItem>
																<DropdownItem
																	key="edit"
																	startContent={<Edit />}
																>
																	تعديل
																</DropdownItem>
															</DropdownMenu>
														</Dropdown>
													</div>
												</TableCell>
											</TableRow>
										);
									})}
							</TableBody>
						</Table>
					</CardBody>
				</Card>
			</div>
		</div>
	);
};

export default BeneficiariesPage;
