import React, { useEffect, useState } from "react";
import TopBar from "../../components/TopBar/TopBar";

import Row from "../../UI/row/Row";
import { useMutation, useQuery } from "react-query";
import {
	addUser,
	editUser,
	getAllDueTypes,
	getUser,
} from "../../api/serverApi";
import { toast } from "react-toastify";
import { useLocation } from "react-router-dom";

import useNavigateWithQuery from "@/hooks/useNavigateWithQuery";
import {
	Button,
	Card,
	CardBody,
	CardHeader,
	Checkbox,
	Input,
	Select,
	SelectItem,
} from "@heroui/react";
import { Eye, EyeSlash, Save } from "@mynaui/icons-react";

const UserFormPage = () => {
	//hooks
	const navigate = useNavigateWithQuery();
	const info = useLocation();

	//states
	const [username, setUsername] = useState("");
	const [firstname, setFirstname] = useState("");
	const [lastname, setLastname] = useState("");
	const [password, setPassword] = useState("");
	const [isPasswordVisible, setIsPasswordVisible] = useState(false);
	const [isConfirmPasswordVisible, setIsConfirmPasswordVisible] =
		useState(false);
	const [confirmPassword, setConfirmPassword] = useState("");
	const [typeFilter, setTypeFilter] = useState(new Set([]));
	const [typeFilterArr, setTypeFilterArr] = useState([]);
	const [permissions, setPermissions] = useState({
		"اضافة مستخدم": false,
		"تعديل مستخدم": false,
		"حذف مستخدم": false,
		"اضافة مستفيد": false,
		"تعديل مستفيد": false,
		"حذف مستفيد": false,
		"اضافة كشف مستحقات": false,
		"تعديل كشف مستحقات": false,
		"حذف كشف مستحقات": false,
		"اضافة سند صرف": false,
		"حذف سند صرف": false,
		"اضافة سند قبض": false,
		"حذف سند قبض": false,

		"مدير النظام": false,
	});

	//queries
	const { data: dueTypes } = useQuery({
		queryKey: ["dueTypes"],
		queryFn: getAllDueTypes,
		select: (res) => res.data.types,
	});
	useQuery({
		queryKey: ["user", info.state?.id],
		queryFn: getUser,
		onSuccess: (res) => {
			setUsername(res.data.user.username);
			setFirstname(res.data.user.first_name);
			setLastname(res.data.user.last_name);

			res.data.user.permissions.forEach((el) => {
				setPermissions((prev) => {
					return { ...prev, [el.permission]: true };
				});
			});
			setTypeFilter(
				new Set(res.data.user.user_dues_types.map((el) => `${el.dues_type_id}`))
			);
		},
		enabled: !!info.state,
	});
	const addMutation = useMutation({
		mutationFn: addUser,
		onSuccess: (res) => {
			toast.success("تم إضافةالمستخدم بنجاح", {
				position: toast.POSITION.TOP_CENTER,
			});
			navigate("./..", {
				// state: {
				// 	receive: res.data.receive[0],
				// },
			});
		},
		onError: (err) => {
			toast.error(err.response.data.message, {
				position: toast.POSITION.TOP_CENTER,
			});
		},
	});
	const editMutation = useMutation({
		mutationFn: editUser,
		onSuccess: (res) => {
			toast.success("تم تعديل المستخدم بنجاح", {
				position: toast.POSITION.TOP_CENTER,
			});
			navigate("./..", {});
		},
		onError: (err) => {
			toast.error(err.response.data.message, {
				position: toast.POSITION.TOP_CENTER,
			});
		},
	});
	//functions
	useEffect(() => {
		setTypeFilterArr(Array.from(typeFilter));
	}, [typeFilter]);
	return (
		<div className="w-full h-full overflow-auto">
			<form
				onSubmit={(e) => {
					e.preventDefault();
					if (password !== confirmPassword) {
						toast.error("كلمة المرور غير متطابقة", {
							position: toast.POSITION.TOP_CENTER,
						});
						return;
					}
					info.state
						? editMutation.mutate({
								username,
								password,
								firstname,
								lastname,
								permissions,
								dueTypes: typeFilterArr,
								id: info.state.id,
						  })
						: addMutation.mutate({
								username,
								password,
								firstname,
								lastname,
								dueTypes: typeFilterArr,
								permissions,
						  });
				}}
			>
				<TopBar
					right={
						<>
							<Button
								color="warning"
								variant="flat"
								onPress={() => navigate("./..")}
							>
								الغاء
							</Button>
							<Button color="primary" icon={<Save />} type="submit">
								حفظ
							</Button>
						</>
					}
				/>
				<div className="w-full p-5 pb-16">
					<Card title="بيانات المستخدم">
						<CardHeader className="bg-primary text-default-50 font-bold text-medium">
							بيانات المستخدم
						</CardHeader>
						<CardBody>
							<Row flex={[1, 3]}>
								<Input
									label="اسم المستخدم"
									value={username}
									onChange={(e) => setUsername(e.target.value)}
								/>
								<></>
								<></>
							</Row>
							<Row flex={[1, 1, 1, 1]}>
								<Input
									label="الاسم الاول"
									value={firstname}
									onChange={(e) => setFirstname(e.target.value)}
								/>
								<Input
									label="الاسم الاخير"
									value={lastname}
									onChange={(e) => setLastname(e.target.value)}
								/>

								<></>
								<></>
							</Row>
							<Row flex={[1, 1, 1, 1]}>
								<Input
									label="كلمة المرور"
									value={password}
									onChange={(e) => setPassword(e.target.value)}
									type={isPasswordVisible ? "text" : "password"}
									endContent={
										<button
											aria-label="toggle password visibility"
											className="focus:outline-solid outline-transparent"
											type="button"
											onClick={() => setIsPasswordVisible(!isPasswordVisible)}
										>
											{isPasswordVisible ? (
												<EyeSlash className="text-2xl text-default-400 pointer-events-none" />
											) : (
												<Eye className="text-2xl text-default-400 pointer-events-none" />
											)}
										</button>
									}
								/>
								<Input
									label="تاكيد كلمة المرور"
									type={isConfirmPasswordVisible ? "text" : "password"}
									endContent={
										<button
											aria-label="toggle password visibility"
											className="focus:outline-solid outline-transparent"
											type="button"
											onClick={() =>
												setIsConfirmPasswordVisible(!isConfirmPasswordVisible)
											}
										>
											{isConfirmPasswordVisible ? (
												<EyeSlash className="text-2xl text-default-400 pointer-events-none" />
											) : (
												<Eye className="text-2xl text-default-400 pointer-events-none" />
											)}
										</button>
									}
									value={confirmPassword}
									onChange={(e) => setConfirmPassword(e.target.value)}
								/>
								<div className="flex align-center  h-14">
									<Checkbox
										isSelected={permissions["مدير النظام"]}
										onChange={(e) =>
											setPermissions((prev) => {
												return {
													...prev,
													"مدير النظام": e.target.checked,
												};
											})
										}
									>
										مدير النظام
									</Checkbox>
								</div>

								<></>
							</Row>
						</CardBody>
					</Card>
					<Card>
						<CardHeader className="bg-primary text-default-50 font-bold text-medium">
							صلاحيات المستخدم
						</CardHeader>
						<CardBody>
							<Row flex={[1, 1, 1]}>
								<Card>
									<CardHeader className="bg-primary text-default-50">
										المستخدمين
									</CardHeader>
									<CardBody>
										<div className="flex flex-col gap-3">
											<Checkbox
												isSelected={permissions["اضافة مستخدم"]}
												onChange={(e) =>
													setPermissions((prev) => {
														return {
															...prev,
															"اضافة مستخدم": e.target.checked,
														};
													})
												}
											>
												إضافة مستخدم
											</Checkbox>
											<Checkbox
												isSelected={permissions["تعديل مستخدم"]}
												onChange={(e) =>
													setPermissions((prev) => {
														return {
															...prev,
															"تعديل مستخدم": e.target.checked,
														};
													})
												}
											>
												تعديل مستخدم
											</Checkbox>
											<Checkbox
												isSelected={permissions["حذف مستخدم"]}
												onChange={(e) =>
													setPermissions((prev) => {
														return { ...prev, "حذف مستخدم": e.target.checked };
													})
												}
											>
												حذف مستخدم
											</Checkbox>
										</div>
									</CardBody>
								</Card>
								<Card>
									<CardHeader className="bg-primary text-default-50">
										المستحقات
									</CardHeader>
									<CardBody>
										<div className="flex flex-col gap-3">
											<Checkbox
												isSelected={permissions["اضافة كشف مستحقات"]}
												onChange={(e) =>
													setPermissions((prev) => {
														return {
															...prev,
															"اضافة كشف مستحقات": e.target.checked,
														};
													})
												}
											>
												إضافة كشف مستحقات
											</Checkbox>
											<Checkbox
												isSelected={permissions["تعديل كشف مستحقات"]}
												onChange={(e) =>
													setPermissions((prev) => {
														return {
															...prev,
															"تعديل كشف مستحقات": e.target.checked,
														};
													})
												}
											>
												تعديل كشف مستحقات
											</Checkbox>
											<Checkbox
												isSelected={permissions["حذف كشف مستحقات"]}
												onChange={(e) =>
													setPermissions((prev) => {
														return {
															...prev,
															"حذف كشف مستحقات": e.target.checked,
														};
													})
												}
											>
												حذف كشف مستحقات
											</Checkbox>
											<Select
												label="نوع الاستحقاق"
												selectionMode="multiple"
												selectedKeys={typeFilter}
												onSelectionChange={setTypeFilter}
												size="sm"
											>
												{dueTypes?.map((el) => (
													<SelectItem className="text-right" key={el.id}>
														{el.name}
													</SelectItem>
												))}
											</Select>
										</div>
									</CardBody>
								</Card>
								<Card>
									<CardHeader className="bg-primary text-default-50">
										المستفيدين
									</CardHeader>
									<CardBody>
										<div className="flex flex-col gap-3">
											<Checkbox
												isSelected={permissions["اضافة مستفيد"]}
												onChange={(e) =>
													setPermissions((prev) => {
														return {
															...prev,
															"اضافة مستفيد": e.target.checked,
														};
													})
												}
											>
												إضافة مستفيد
											</Checkbox>
											<Checkbox
												isSelected={permissions["تعديل مستفيد"]}
												onChange={(e) =>
													setPermissions((prev) => {
														return {
															...prev,
															"تعديل مستفيد": e.target.checked,
														};
													})
												}
											>
												تعديل مستفيد
											</Checkbox>
											<Checkbox
												isSelected={permissions["حذف مستفيد"]}
												onChange={(e) =>
													setPermissions((prev) => {
														return { ...prev, "حذف مستفيد": e.target.checked };
													})
												}
											>
												حذف مستفيد
											</Checkbox>
										</div>
									</CardBody>
								</Card>
							</Row>
							<Row flex={[1, 1, 1]}>
								<Card>
									<CardHeader className="bg-primary text-default-50">
										الصرف
									</CardHeader>
									<CardBody>
										<div className="flex flex-col gap-3">
											<Checkbox
												isSelected={permissions["اضافة سند صرف"]}
												onChange={(e) =>
													setPermissions((prev) => {
														return {
															...prev,
															"اضافة سند صرف": e.target.checked,
														};
													})
												}
											>
												إضافة سند صرف
											</Checkbox>
											<Checkbox
												isSelected={permissions["حذف سند صرف"]}
												onChange={(e) =>
													setPermissions((prev) => {
														return { ...prev, "حذف سند صرف": e.target.checked };
													})
												}
											>
												حذف سند صرف
											</Checkbox>
										</div>
									</CardBody>
								</Card>
								<Card>
									<CardHeader className="bg-primary text-default-50">
										القبض
									</CardHeader>
									<CardBody>
										<div className="flex flex-col gap-3">
											<Checkbox
												isSelected={permissions["اضافة سند قبض"]}
												onChange={(e) =>
													setPermissions((prev) => {
														return {
															...prev,
															"اضافة سند قبض": e.target.checked,
														};
													})
												}
											>
												إضافة سند قبض
											</Checkbox>
											<Checkbox
												isSelected={permissions["حذف سند قبض"]}
												onChange={(e) =>
													setPermissions((prev) => {
														return { ...prev, "حذف سند قبض": e.target.checked };
													})
												}
											>
												حذف سند قبض
											</Checkbox>
										</div>
									</CardBody>
								</Card>
							</Row>
						</CardBody>
					</Card>
				</div>
			</form>
		</div>
	);
};

export default UserFormPage;
