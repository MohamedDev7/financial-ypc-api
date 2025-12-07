import Row from "../../UI/row/Row";
import { useLocation } from "react-router-dom";
import { useState } from "react";
import { useMutation, useQuery } from "react-query";
import {
	addBeneficiary,
	ediBeneficiary,
	getBeneficiary,
} from "../../api/serverApi";
import {
	Button,
	Card,
	CardHeader,
	CardBody,
	Input,
	Select,
	SelectItem,
} from "@heroui/react";
import { X, Save } from "@mynaui/icons-react";
import { toast } from "react-toastify";
import TopBar from "../../components/TopBar/TopBar";
import useNavigateWithQuery from "@/hooks/useNavigateWithQuery";
const BeneficiaryFormPage = () => {
	//hooks
	const navigate = useNavigateWithQuery();
	const info = useLocation();
	//states
	const [name, setName] = useState("");
	const [financialNumber, setFinancialNumber] = useState("");
	//queries
	useQuery({
		queryKey: ["Beneficiary", info.state?.id],
		queryFn: getBeneficiary,
		onSuccess: (res) => {
			setName(res.data.beneficiary.name);
			setFinancialNumber(res.data.beneficiary.financial_num);
		},
		enabled: !!info.state,
	});

	const addMutation = useMutation({
		mutationFn: addBeneficiary,
		onSuccess: () => {
			toast.success("تم إضافة المستفيد بنجاح", {
				position: toast.POSITION.TOP_CENTER,
			});
			navigate("./..");
		},
		onError: (err) => {
			toast.error(err.response.data.message, {
				position: toast.POSITION.TOP_CENTER,
			});
		},
	});
	const editMutation = useMutation({
		mutationFn: ediBeneficiary,
		onSuccess: () => {
			toast.success("تم تعديل المستفيد بنجاح", {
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
	const nameChangeHandler = (e) => {
		setName(e.target.value);
	};

	return (
		<div className="w-full h-full overflow-auto">
			<form
				onSubmit={(e) => {
					e.preventDefault();

					{
						info.state
							? editMutation.mutate({
									id: info.state.id,
									name: name.replace(/\s+/g, " ").trim(),
									financialNumber,
							  })
							: addMutation.mutate({
									name: name.replace(/\s+/g, " ").trim(),
									financialNumber,
							  });
					}
				}}
			>
				<TopBar
					right={
						<>
							<Button
								color="warning"
								startContent={<X />}
								onClick={() => {
									navigate("./..");
								}}
							>
								الغاء
							</Button>
							<Button
								color="primary"
								startContent={<Save />}
								type="submit"
								disabled={addMutation.isLoading || editMutation.isLoading}
							>
								حفظ
							</Button>
						</>
					}
				/>
				<div className="w-full p-5 pb-16">
					<Card>
						<CardHeader className="bg-primary text-default-50 font-bold text-medium">
							بيانات المستفيد
						</CardHeader>
						<CardBody>
							<Row flex={[2, 1, 1]}>
								<Input
									label="اسم المستفيد"
									value={name}
									size="sm"
									onChange={nameChangeHandler}
									required
								/>
								<Input
									label="الرقم المالي"
									value={financialNumber}
									onChange={(e) => setFinancialNumber(e.target.value)}
									type="number"
									size="sm"
								/>
							</Row>
						</CardBody>
					</Card>
				</div>
			</form>
		</div>
	);
};

export default BeneficiaryFormPage;
