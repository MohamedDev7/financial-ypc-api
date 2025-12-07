import React, { useRef, useState } from "react";
import { deleteUser, getAllUsers } from "../../api/serverApi";
import { useMutation, useQuery, useQueryClient } from "react-query";

import { toast } from "react-toastify";
import TopBar from "../../components/TopBar/TopBar";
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
} from "@heroui/react";

import { Plus, Trash, X, DotsVertical, Edit } from "@mynaui/icons-react";
import useNavigateWithQuery from "@/hooks/useNavigateWithQuery";
import { useSearchParams } from "react-router-dom";
const UsersPage = () => {
	//hooks
	const navigate = useNavigateWithQuery();
	const queryClient = useQueryClient();
	const { isOpen, onOpen, onOpenChange, onClose } = useDisclosure();
	//states
	const [searchParams, setSearchParams] = useSearchParams();
	const rowsPerPage = parseInt(searchParams.get("rowsPerPage")) || 5;

	const [dialogMode, setDialogMode] = useState("");
	const [dialogPayload, setDialogPayload] = useState(null);
	//queries
	const { data: users } = useQuery({
		queryKey: ["users"],
		queryFn: getAllUsers,
		select: (res) => {
		
			return res.data.users;
		},
		onError: (err) => {
			toast.error(err.response.data.message, {
				position: toast.POSITION.TOP_CENTER,
			});
		},
	});
	const deleteMutation = useMutation({
		mutationFn: deleteUser,
		onSuccess: () => {
			toast.success("تم حذف المستخدم بنجاح", {
				position: toast.POSITION.TOP_CENTER,
			});
			onClose();
			setDialogMode("");
			queryClient.invalidateQueries("users");
		},

		onError: (err) => {
			toast.error(err.response.data.message, {
				position: toast.POSITION.TOP_CENTER,
			});
			onClose();
			setDialogMode("");
		},
	});
	return (
		<div className="w-full h-full overflow-auto ">
			<Modal isOpen={isOpen} onOpenChange={onOpenChange} size="xl" dir="rtl">
				<ModalContent>
					{() => (
						<>
							<ModalHeader className="flex flex-col gap-1">
								{dialogMode === "delete" && "حذف  مستخدم"}
							</ModalHeader>
							<ModalBody>
								{dialogMode === "delete" && (
									<div>
										{`هل انت متاكد من حذف   المستخدم ${dialogPayload?.username}  ؟`}
									</div>
								)}
							</ModalBody>
							<ModalFooter>
								{dialogMode === "delete" && (
									<div className="flex gap-3">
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
													if (dialogPayload?.id)
														deleteMutation.mutate(dialogPayload.id);
												}}
												startContent={<Trash />}
											>
												تأكيد
											</Button>
										)}
									</div>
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
							color="primary"
							icon={<Plus />}
							onPress={() => {
								navigate("./add");
							}}
						>
							إضافة
						</Button>
					</>
				}
			/>
			<div className="w-full p-5 pb-16">
				<Card>
					<CardHeader className="bg-primary text-default-50 font-bold text-medium">
						المستخدمين
					</CardHeader>
					<CardBody>
						<Table aria-labelledby="table">
							<TableHeader>
								<TableColumn>م</TableColumn>
								<TableColumn>اسم المستخدم</TableColumn>
								<TableColumn>الاسم</TableColumn>
								<TableColumn>الصلاحيات</TableColumn>
								<TableColumn>خيارات</TableColumn>
							</TableHeader>
							<TableBody>
								{users &&
									users.map((user, i) => {
										return (
											<TableRow key={user.id}>
												<TableCell>{i + 1}</TableCell>
												<TableCell>{user.username}</TableCell>
												<TableCell>
													{user.first_name} {user.last_name}
												</TableCell>
												<TableCell>
													{user.permissions
														.map((el) => el.permission)
														.join(", ")}
												</TableCell>
												<TableCell>
													<div className="relative flex justify-center items-center gap-2">
														<Dropdown>
															<DropdownTrigger>
																<Button isIconOnly variant="light">
																	<DotsVertical size="40" />
																</Button>
															</DropdownTrigger>
															<DropdownMenu
																onAction={(key) => {
																	if (key === "delete") {
																		setDialogMode("delete");
																		setDialogPayload({
																			id: user.id,
																			username: user.username,
																		});
																		onOpen();
																	}
																	if (key === "edit") {
																		navigate("./edit", {
																			state: { id: user.id },
																		});
																	}
																}}
															>
																<DropdownItem
																	key="edit"
																	startContent={<Edit />}
																>
																	تعديل
																</DropdownItem>

																<DropdownItem
																	key="delete"
																	className="text-danger"
																	color="danger"
																	startContent={<Trash />}
																>
																	حذف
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

export default UsersPage;
