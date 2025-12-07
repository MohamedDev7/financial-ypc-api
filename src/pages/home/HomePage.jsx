import Card from "../../UI/card/Card";
import classes from "./homePage.module.scss";
import { getAllStatistics } from "../../api/serverApi";
import { useQuery } from "react-query";
import { useState } from "react";

const HomePage = () => {
	//states
	const [total, setTotal] = useState(0);
	//queries

	const { data: statistics } = useQuery({
		queryKey: ["statistics"],
		queryFn: getAllStatistics,
		select: (res) => {
			return res.data.statistics;
		},
		onSuccess: (data) => {
			let total = 0;
			console.log(`res.data.statistics`, data);
			data.balances.forEach((el) => {
				total = total + +el.balance;
			});
			setTotal(total);
		},
	});
	return (
		<>
			{statistics ? (
				<div className={classes.container}>
					<div style={{ display: "flex", gap: "15px" }}>
						<Card title={`اجمالي الرصيد`} width="500px">
							<div className={classes.card}>
								<div className={classes.number}>{total.toLocaleString()}</div>
								<div className={classes.text}>ريال</div>
							</div>
						</Card>
						<Card title="المستحقات الغير مستلمة" width="350px">
							<div className={classes.card}>
								<div className={classes.number}>{statistics.unPaid}</div>
								<div className={classes.text}>مستحق</div>
							</div>
						</Card>
						<Card title="الكشوفات المفتوحة" width="350px">
							<div className={classes.card}>
								<div className={classes.number}>{statistics.openDocs}</div>
								<div className={classes.text}>كشوفات</div>
							</div>
						</Card>
					</div>
					<div style={{ display: "flex", gap: "15px" }}>
						{statistics.balances.map((el) => (
							<Card title={el.clause_name} width="500px" key={el.clause_id}>
								<div className={classes.card}>
									<div className={classes.number}>
										{el.balance.toLocaleString()}
									</div>
									<div className={classes.text}>ريال</div>
								</div>
							</Card>
						))}
					</div>
				</div>
			) : null}
		</>
	);
};

export default HomePage;
